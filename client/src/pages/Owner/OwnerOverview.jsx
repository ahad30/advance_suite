import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetOwnerOverviewQuery } from "@/features/Owner/ownerApi";
import { formatDate, formatMoney } from "@/utils/formatters";
import { INQUIRY_STATUS_OPTIONS, inquiryStatusLabel } from "@/utils/ownerLabels";

function Stat({ label, value, hint, testId }) {
	return (
		<div className="border border-line bg-surface p-5" data-testid={testId}>
			<p className="text-xs uppercase tracking-[0.14em] text-ink-muted">{label}</p>
			<p className="mt-3 font-display text-4xl leading-none">{value}</p>
			{hint && <p className="mt-2 text-xs text-ink-muted">{hint}</p>}
		</div>
	);
}

function Panel({ title, children, testId }) {
	return (
		<section className="border border-line bg-surface p-5" data-testid={testId}>
			<h2 className="text-xs uppercase tracking-[0.14em] text-ink-muted">{title}</h2>
			<div className="mt-4">{children}</div>
		</section>
	);
}

/** /owner: the day's figures, all computed by the server from the demo database. */
export default function OwnerOverview() {
	const { data, isLoading, isError, refetch } = useGetOwnerOverviewQuery(undefined, { refetchOnMountOrArgChange: true });

	if (isLoading) return <Skeleton className="h-96 w-full" />;
	if (isError || !data) {
		return (
			<p className="py-16 text-center text-ink-muted">
				The overview could not load.{" "}
				<button type="button" className="underline" onClick={refetch}>
					Try again
				</button>
			</p>
		);
	}

	const pipeline = data.pipelineValue.length
		? data.pipelineValue.map((p) => formatMoney(p.total, p.currency)).join(" · ")
		: formatMoney(0);
	const maxStatus = Math.max(1, ...Object.values(data.byStatus));
	const maxSource = Math.max(1, ...data.bySource.map((s) => s.count));

	return (
		<>
			<Helmet>
				<title>Owner overview | Advance Suite demo</title>
			</Helmet>
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<p className="eyebrow text-brass">Owner dashboard</p>
					<h1 className="mt-2 font-display text-4xl">Today at a glance</h1>
				</div>
				<p
					className="border border-brass/60 px-3 py-1 text-xs uppercase tracking-[0.14em] text-brass"
					data-testid="owner-demo-label"
				>
					Demo data
				</p>
			</div>

			<div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid="owner-stats">
				<Stat label="New inquiries" value={data.newInquiries} hint="Waiting for a first look" testId="owner-stat-new" />
				<Stat
					label="Open inquiries"
					value={data.openInquiries}
					hint="Not won, lost or archived"
					testId="owner-stat-open"
				/>
				<Stat label="Draft quotations" value={data.quotations.draft} testId="owner-stat-drafts" />
				<Stat label="Sent, awaiting reply" value={data.quotations.sent} testId="owner-stat-sent" />
				<Stat
					label="Pipeline value"
					value={pipeline}
					hint="Open draft and sent quotations"
					testId="owner-stat-pipeline"
				/>
				<Stat
					label="Conversion rate"
					value={data.conversionRate === null ? "–" : `${Math.round(data.conversionRate * 100)}%`}
					hint="Won out of won and lost"
					testId="owner-stat-conversion"
				/>
				<Stat
					label="Repeat customers"
					value={data.repeatCustomers}
					hint="Same email, more than one request"
					testId="owner-stat-repeat"
				/>
				<Stat
					label="Follow-ups due"
					value={data.followUpsDue}
					hint={data.activeOrders === null ? "Active orders arrive with the customer portal" : undefined}
					testId="owner-stat-followups"
				/>
			</div>

			<div className="mt-6 grid gap-3 lg:grid-cols-3">
				<Panel title="Inquiries by status" testId="owner-by-status">
					<ul className="space-y-2">
						{INQUIRY_STATUS_OPTIONS.map((s) => (
							<li key={s.key} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-sm">
								<Link to={`/owner/pipeline?status=${s.key}`} className="text-ink-muted hover:text-ink">
									{s.label}
								</Link>
								<span className="h-2 bg-line">
									<span
										className="block h-full bg-brass"
										style={{ width: `${(data.byStatus[s.key] / maxStatus) * 100}%` }}
									/>
								</span>
								<span className="text-right tabular-nums">{data.byStatus[s.key]}</span>
							</li>
						))}
					</ul>
				</Panel>
				<Panel title="Inquiries by source" testId="owner-by-source">
					{data.bySource.length ? (
						<ul className="space-y-2">
							{data.bySource.map((s) => (
								<li key={s.source} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-sm">
									<span className="truncate capitalize text-ink-muted">{s.source}</span>
									<span className="h-2 bg-line">
										<span
											className="block h-full bg-accent"
											style={{ width: `${(s.count / maxSource) * 100}%` }}
										/>
									</span>
									<span className="text-right tabular-nums">{s.count}</span>
								</li>
							))}
						</ul>
					) : (
						<p className="text-sm text-ink-muted">No inquiries yet.</p>
					)}
				</Panel>
				<Panel title="Upcoming delivery dates" testId="owner-deadlines">
					{data.upcomingDeadlines.length ? (
						<ul className="divide-y divide-line text-sm">
							{data.upcomingDeadlines.map((d) => (
								<li key={d.reference} className="flex items-center justify-between gap-3 py-2">
									<Link to={`/owner/inquiries/${d.reference}`} className="min-w-0 truncate hover:underline">
										{d.company}
									</Link>
									<span className="shrink-0 text-ink-muted">
										{formatDate(d.deadline)} · {inquiryStatusLabel(d.status)}
									</span>
								</li>
							))}
						</ul>
					) : (
						<p className="text-sm text-ink-muted">No open request has a delivery date set.</p>
					)}
				</Panel>
			</div>
			<p className="mt-6 text-xs text-ink-muted">
				Every figure is counted from this demo&rsquo;s own records when the page loads. None of it describes a real
				business.
			</p>
		</>
	);
}
