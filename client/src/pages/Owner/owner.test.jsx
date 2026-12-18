import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import QuotationEditor from "@/features/Owner/QuotationEditor";
import OwnerGate from "@/layouts/Owner/OwnerGate";
import PrototypeNotice from "@/Shared/PrototypeNotice/PrototypeNotice";
import { jsonResponse, renderWithProviders } from "@/test/renderWithProviders";
import { stubApi } from "@/test/stubApi";
import OwnerPipeline from "./OwnerPipeline";

const ok = (data) => ({ success: true, message: null, data });
const ROLES = ["visitor", "owner", "wholesale", "retail"];
const role = (r) => ok({ role: r, roles: ROLES });

const CARD = {
	reference: "AS-Q-2612-0007",
	requestType: "quote",
	company: "Zz Harbour Outfitters",
	contactName: "Test Buyer",
	status: "new",
	totalPieces: 120,
	currency: "USD",
	createdAt: "2026-12-10T10:00:00.000Z",
	followUpDue: true,
	latestQuote: null,
	isDemo: false,
};

const INQUIRY = {
	reference: "AS-Q-2612-0007",
	currency: "USD",
	lines: [{ categorySlug: "suits", productName: null, fabricName: "Navy Twill", style: "Notch lapel", quantity: 40 }],
	quotations: [],
};

afterEach(() => vi.unstubAllGlobals());

describe("DemoRoleSwitcher", () => {
	it("stays hidden when the server has no demo mode", async () => {
		stubApi();
		renderWithProviders(<PrototypeNotice />);
		expect(await screen.findByText(/Independent SaihanLabs/)).toBeInTheDocument();
		await waitFor(() => expect(screen.queryByTestId("demo-role-switch")).not.toBeInTheDocument());
	});

	it("switches the role and opens the dashboard for the owner", async () => {
		let current = "visitor";
		const fetchMock = stubApi({ "/demo/role": () => jsonResponse(role(current)) });
		renderWithProviders(
			<Routes>
				<Route path="/" element={<PrototypeNotice />} />
				<Route path="/owner" element={<p>dashboard opened</p>} />
			</Routes>,
		);
		const select = await screen.findByTestId("demo-role-switch");
		expect(select).toHaveValue("visitor");
		current = "owner";
		await userEvent.selectOptions(select, "owner");
		expect(await screen.findByText("dashboard opened")).toBeInTheDocument();
		const put = fetchMock.mock.calls.map(([r]) => r).find((r) => r.method === "PUT");
		expect(await put.json()).toEqual({ role: "owner" });
	});
});

describe("OwnerGate", () => {
	it("asks a visitor to switch to the owner role before showing anything", async () => {
		stubApi({ "/demo/role": role("visitor") });
		renderWithProviders(
			<OwnerGate>
				<p>secret figures</p>
			</OwnerGate>,
		);
		expect(await screen.findByTestId("owner-gate")).toBeInTheDocument();
		expect(screen.queryByText("secret figures")).not.toBeInTheDocument();
	});
});

describe("OwnerPipeline", () => {
	it("puts each request in its status column and moves it", async () => {
		let status = "new";
		const fetchMock = stubApi({
			"/owner/inquiries": () => jsonResponse(ok([{ ...CARD, status }])),
			[`/owner/inquiries/${CARD.reference}/status`]: () => {
				status = "qualified";
				return jsonResponse(ok({ ...CARD, status }));
			},
		});
		renderWithProviders(<OwnerPipeline />, { route: "/owner/pipeline" });
		const column = await screen.findByTestId("owner-column-new");
		expect(within(column).getByText("Zz Harbour Outfitters")).toBeInTheDocument();
		expect(within(column).getByText("Follow-up due")).toBeInTheDocument();

		await userEvent.selectOptions(within(column).getByTestId(`owner-move-${CARD.reference}`), "qualified");
		await waitFor(() =>
			expect(within(screen.getByTestId("owner-column-qualified")).getByText("Zz Harbour Outfitters")).toBeInTheDocument(),
		);
		const patch = fetchMock.mock.calls.map(([r]) => r).find((r) => r.method === "PATCH");
		expect(await patch.json()).toEqual({ status: "qualified" });
	});
});

describe("QuotationEditor", () => {
	it("starts from the request's lines, previews totals and sends prices in cents", async () => {
		const user = userEvent.setup();
		const fetchMock = stubApi({
			"/wholesale/rules": ok({ rules: { currencies: ["USD", "EUR"] } }),
			[`/owner/inquiries/${INQUIRY.reference}/quotations`]: () =>
				jsonResponse(
					{
						success: false,
						message: "Validation failed",
						errors: { validUntil: ["Valid-until cannot be in the past"] },
					},
					422,
				),
		});
		renderWithProviders(<QuotationEditor inquiry={INQUIRY} />);
		await user.click(screen.getByTestId("owner-quote-new"));
		expect(screen.getByTestId("owner-quote-line-0-description")).toHaveValue("suits, Navy Twill, Notch lapel");

		await user.type(screen.getByTestId("owner-quote-line-0-price"), "189.50");
		await user.clear(screen.getByTestId("owner-quote-discount"));
		await user.type(screen.getByTestId("owner-quote-discount"), "10");
		await user.clear(screen.getByTestId("owner-quote-shipping"));
		await user.type(screen.getByTestId("owner-quote-shipping"), "125");
		// 40 × 189.50 = 7580.00, less 10% = 6822.00, plus 125.00 = 6947.00
		expect(screen.getByTestId("owner-quote-total")).toHaveTextContent("$6,947");

		await user.click(screen.getByTestId("owner-quote-save"));
		expect(await screen.findByText("Valid-until cannot be in the past")).toBeInTheDocument();
		const post = fetchMock.mock.calls.map(([r]) => r).find((r) => r.method === "POST");
		expect(await post.json()).toMatchObject({
			discountPercent: 10,
			shipping: 12500,
			lines: [{ description: "suits, Navy Twill, Notch lapel", quantity: 40, unitPrice: 18950 }],
		});
	});

	it("flags a malformed price before sending anything", async () => {
		const user = userEvent.setup();
		const fetchMock = stubApi({ "/wholesale/rules": ok({ rules: { currencies: ["USD"] } }) });
		renderWithProviders(<QuotationEditor inquiry={INQUIRY} />);
		await user.click(screen.getByTestId("owner-quote-new"));
		await user.type(screen.getByTestId("owner-quote-line-0-price"), "12.345");
		await user.click(screen.getByTestId("owner-quote-save"));
		expect(screen.getByText("A price like 189.50")).toBeInTheDocument();
		expect(fetchMock.mock.calls.some(([r]) => r.method === "POST")).toBe(false);
	});
});
