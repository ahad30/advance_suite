import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, renderWithProviders } from "@/test/renderWithProviders";
import { stubApi } from "@/test/stubApi";
import Journal from "./Journal";
import JournalArticle from "./JournalArticle";

afterEach(() => vi.unstubAllGlobals());

const post = (slug, title, tags) => ({
	slug,
	title,
	excerpt: `${title} excerpt.`,
	coverImage: null,
	tags,
	author: "Demo author",
	readingMinutes: 3,
	publishedAt: "2026-12-01T10:00:00.000Z",
});
const POSTS = [post("one", "Flannel notes", ["Fabric"]), post("two", "Measuring", ["Fit"]), post("three", "Linen", ["Fabric"])];
const list = { success: true, message: null, data: POSTS, meta: { page: 1, limit: 24, total: 3, totalPages: 1 } };

const article = () => (
	<Routes>
		<Route path="/journal/:slug" element={<JournalArticle />} />
	</Routes>
);

describe("Journal page", () => {
	it("lists every post and filters by subject", async () => {
		const user = userEvent.setup();
		stubApi({ "/journal": list });
		renderWithProviders(<Journal />, { route: "/journal" });
		expect(await screen.findByRole("link", { name: "Flannel notes" })).toHaveAttribute("href", "/journal/one");
		const page = screen.getByTestId("journal-page");
		expect(within(page).getAllByRole("article")).toHaveLength(3);

		await user.click(screen.getByTestId("journal-tag-fit"));
		expect(screen.getByTestId("journal-tag-fit")).toHaveAttribute("aria-pressed", "true");
		expect(within(page).getAllByRole("article")).toHaveLength(1);
		expect(screen.getByRole("link", { name: "Measuring" })).toBeInTheDocument();
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("From the atelier");
		expect(screen.getByText(/demo articles written for this prototype/i)).toBeInTheDocument();
	});
});

describe("Journal article", () => {
	it("renders the Markdown body as elements, never as HTML, and marks the post as a demo", async () => {
		stubApi({
			"/journal/one": {
				success: true,
				message: null,
				data: {
					...POSTS[0],
					body: "Intro.\n\n## Weights\n\n1. **Light** cloth\n2. Heavy\n\n<img src=x onerror=alert(1)>",
				},
			},
			"/journal": list,
		});
		const { container } = renderWithProviders(article(), { route: "/journal/one" });
		expect(await screen.findByRole("heading", { level: 1, name: "Flannel notes" })).toBeInTheDocument();
		expect(screen.getByRole("heading", { level: 2, name: "Weights" })).toBeInTheDocument();
		expect(screen.getByText("Light").tagName).toBe("STRONG");
		expect(container.querySelector("img[onerror]")).toBeNull();
		expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
		expect(screen.getByText("Demo article")).toBeInTheDocument();
		expect(await screen.findByTestId("journal-next-two")).toBeInTheDocument();
		expect(screen.queryByTestId("journal-next-one")).not.toBeInTheDocument();
	});

	it("shows the not-found page for an unknown post", async () => {
		stubApi({ "/journal/nope": () => jsonResponse({ success: false, message: "This article is not available." }, 404) });
		renderWithProviders(article(), { route: "/journal/nope" });
		expect(await screen.findByTestId("error-page-404")).toBeInTheDocument();
	});
});
