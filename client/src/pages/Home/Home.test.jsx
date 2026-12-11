import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, renderWithProviders } from "@/test/renderWithProviders";
import Home from "./Home";

afterEach(() => vi.unstubAllGlobals());

describe("Home (milestone a shell)", () => {
	it("shows the API as connected when /api/health answers", async () => {
		const fetchMock = vi.fn(async () =>
			jsonResponse({
				success: true,
				message: null,
				data: { status: "ok", app: "Advance Suite", env: "test", database: "connected", time: "" },
			}),
		);
		vi.stubGlobal("fetch", fetchMock);
		renderWithProviders(<Home />);

		expect(await screen.findByText(/API connected · database connected · test/)).toBeInTheDocument();
		const request = /** @type {Request} */ (fetchMock.mock.calls[0][0]);
		expect(request.url).toBe("http://localhost/api/health");
		expect(request.credentials).toBe("include");
	});

	it("explains when the API cannot be reached", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => jsonResponse({ success: false, message: "Something went wrong" }, 500)),
		);
		renderWithProviders(<Home />);
		expect(await screen.findByText(/API unreachable/)).toBeInTheDocument();
	});
});
