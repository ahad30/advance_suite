import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import { stubApi } from "@/test/stubApi";
import AnnouncementBar, { ROTATE_MS } from "./AnnouncementBar";

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

const text = () => screen.getByTestId("announcement-text");
const wait = (ms) => act(async () => vi.advanceTimersByTime(ms));

describe("AnnouncementBar", () => {
	it("rotates through the announcements and wraps around", async () => {
		stubApi();
		renderWithProviders(<AnnouncementBar />);
		expect(await screen.findByText("First announcement")).toBeInTheDocument();

		await wait(ROTATE_MS);
		expect(text()).toHaveTextContent("Second announcement");
		await wait(ROTATE_MS * 2);
		expect(text()).toHaveTextContent("First announcement");
	});

	it("pauses while hovered and resumes afterwards", async () => {
		stubApi();
		renderWithProviders(<AnnouncementBar />);
		await screen.findByText("First announcement");
		const bar = screen.getByTestId("announcement-bar");

		fireEvent.mouseEnter(bar);
		await wait(ROTATE_MS * 2);
		expect(text()).toHaveTextContent("First announcement");

		fireEvent.mouseLeave(bar);
		await wait(ROTATE_MS);
		expect(text()).toHaveTextContent("Second announcement");
	});

	it("stays put once paused, and the buttons still step through", async () => {
		stubApi();
		renderWithProviders(<AnnouncementBar />);
		await screen.findByText("First announcement");
		const pause = screen.getByRole("button", { name: "Pause announcements" });

		fireEvent.click(pause);
		expect(pause).toHaveAttribute("aria-pressed", "true");
		expect(pause).toHaveAccessibleName("Play announcements");
		await wait(ROTATE_MS * 2);
		expect(text()).toHaveTextContent("First announcement");

		fireEvent.click(screen.getByRole("button", { name: "Previous announcement" }));
		expect(text()).toHaveTextContent("Third announcement");
	});

	it("never rotates on its own under reduced motion", async () => {
		globalThis.__reducedMotion = true;
		stubApi();
		renderWithProviders(<AnnouncementBar />);
		await screen.findByText("First announcement");
		await wait(ROTATE_MS * 2);
		expect(text()).toHaveTextContent("First announcement");
	});

	it("shows a single announcement without controls", async () => {
		stubApi({
			"/settings/public": {
				success: true,
				message: null,
				data: { currency: "USD", freeShippingThreshold: 0, shippingRates: {}, announcements: ["Only one"] },
			},
		});
		renderWithProviders(<AnnouncementBar />);
		expect(await screen.findByText("Only one")).toBeInTheDocument();
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});
});
