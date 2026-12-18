import sequelize from "@libs/db/connection";
import { BulkOrderInquiryModel } from "@models/index";
import { INQUIRY_STATUSES } from "@utils/shared/constants";
import { Op, QueryTypes } from "sequelize";
import { CLOSED_STATUSES, latestQuotes } from "./pipeline.serv";

const UPCOMING_LIMIT = 5;

//* Every figure is computed from the demo database on request; nothing here is a stored or invented number.
async function overview() {
	const today = new Date().toISOString().slice(0, 10);
	const open = { status: { [Op.notIn]: CLOSED_STATUSES } };

	const [statusRows, sourceRows, repeatRows, followUpsDue, upcoming, openRows] = await Promise.all([
		sequelize.query<{ status: string; n: string }>("SELECT status, COUNT(*) AS n FROM bulk_order_inquiries GROUP BY status", {
			type: QueryTypes.SELECT,
		}),
		sequelize.query<{ source: string; n: string }>(
			"SELECT COALESCE(NULLIF(utm_source, ''), 'direct') AS source, COUNT(*) AS n FROM bulk_order_inquiries GROUP BY 1 ORDER BY 2 DESC, 1",
			{ type: QueryTypes.SELECT },
		),
		sequelize.query<{ n: string }>(
			"SELECT COUNT(*) AS n FROM (SELECT lower(email) FROM bulk_order_inquiries GROUP BY 1 HAVING COUNT(*) > 1) AS repeaters",
			{ type: QueryTypes.SELECT },
		),
		BulkOrderInquiryModel.count({ where: { ...open, nextFollowUpAt: { [Op.lte]: today } } }),
		BulkOrderInquiryModel.findAll({
			where: { ...open, deadline: { [Op.gte]: today } },
			order: [["deadline", "ASC"]],
			limit: UPCOMING_LIMIT,
			attributes: ["reference", "company", "deadline", "status"],
		}),
		BulkOrderInquiryModel.findAll({ where: open, attributes: ["id"] }),
	]);

	const byStatus = Object.fromEntries(INQUIRY_STATUSES.map((s) => [s, 0])) as Record<string, number>;
	for (const r of statusRows) byStatus[r.status] = Number(r.n);
	const decided = byStatus.won + byStatus.lost;

	const quotes = [...(await latestQuotes(openRows.map((r) => r.id))).values()];
	const pipelineValue: Record<string, number> = {};
	for (const q of quotes) {
		if (q.status === "draft" || q.status === "sent") pipelineValue[q.currency] = (pipelineValue[q.currency] ?? 0) + q.total;
	}

	return {
		newInquiries: byStatus.new,
		openInquiries: openRows.length,
		byStatus,
		quotations: {
			draft: quotes.filter((q) => q.status === "draft").length,
			sent: quotes.filter((q) => q.status === "sent").length,
			accepted: quotes.filter((q) => q.status === "accepted").length,
		},
		pipelineValue: Object.entries(pipelineValue).map(([currency, total]) => ({ currency, total })),
		conversionRate: decided ? byStatus.won / decided : null,
		repeatCustomers: Number(repeatRows[0]?.n ?? 0),
		followUpsDue,
		upcomingDeadlines: upcoming.map((r) => r.toJSON()),
		bySource: sourceRows.map((r) => ({ source: r.source, count: Number(r.n) })),
		//? wholesale orders arrive with W3; until then there is nothing to count
		activeOrders: null,
		isDemo: true,
	};
}

export const OverviewServ = { overview };
