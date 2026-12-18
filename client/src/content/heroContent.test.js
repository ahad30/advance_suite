import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { HERO_ASSET_SLOTS, HERO_ASSETS, heroAsset } from "./heroAssets";
import { HOME_ASSET_SLOTS, HOME_ASSETS, homeAsset } from "./homeAssets";
import { LABEL_STYLES } from "@/utils/studioConfig";
import {
	CRAFT_STAGES,
	DEMO_LABELS,
	FACTORY,
	FINAL_ENTRANCES,
	JOURNEY,
	LOOK,
	LOOKBOOK,
	LOOKBOOK_FILTERS,
	OCCASIONS,
	WHOLESALE_JOURNEY,
} from "./homeContent";
import { HERO_SLIDES, SHOWROOM_FABRICS, pickShowroomFabrics, quoteLink, studioLink } from "./heroSlides";

describe("hero slides", () => {
	it("open with wholesale, whose first call to action is the quote builder", () => {
		expect(HERO_SLIDES.map((s) => s.key)).toEqual(["wholesale", "retail", "studio"]);
		expect(HERO_SLIDES[0].primary).toMatchObject({ to: "/quote", testId: "hero-quote" });
		expect(HERO_SLIDES[0].secondary.to).toBe("/private-label");
		expect(HERO_SLIDES[1].primary.to).toBe("/products");
		expect(HERO_SLIDES[1].secondary.to).toBe("/fabrics");
	});

	it("carry only the cloth into the Studio and the quote builder", () => {
		expect(studioLink("navy-twill")).toBe("/suit-studio?fabric=navy-twill");
		expect(studioLink(undefined)).toBe("/suit-studio");
		expect(quoteLink("olive-herringbone")).toBe("/quote?fabric=olive-herringbone");
	});

	it("pick the preferred showroom cloths in order and top up from the library", () => {
		const library = ["sand-linen", "tobacco-glen-check", "navy-twill", "stone-hopsack", "charcoal-flannel"].map((slug) => ({
			slug,
		}));
		expect(pickShowroomFabrics(library).map((f) => f.slug)).toEqual([
			"navy-twill",
			"charcoal-flannel",
			"tobacco-glen-check",
			"sand-linen",
			"stone-hopsack",
		]);
		expect(pickShowroomFabrics([])).toEqual([]);
		expect(SHOWROOM_FABRICS).toHaveLength(6);
	});
});

/** Every filled slot says what it is and who made it, and each of its files is in client/public. */
function expectShipped(resolve, slots, supplied) {
	for (const slot of Object.keys(slots)) {
		const given = supplied[slot];
		if (!given) continue;
		expect(given.kind, slot).toMatch(/^(photograph|licensed|ai-generated)$/);
		if (given.kind === "licensed") expect(given.credit, slot).toMatch(/^Photo: .+ \/ Unsplash$/);
		expect(typeof given.alt, slot).toBe("string");
		const asset = resolve(slot);
		for (const format of ["avif", "webp"]) {
			for (const entry of asset.srcSet(format).split(", ")) {
				const file = join(dirname(fileURLToPath(import.meta.url)), "../../public", entry.split(" ")[0]);
				expect(existsSync(file), entry).toBe(true);
			}
		}
	}
}

describe("hero assets", () => {
	it("caption, credit and ship every filled slot, and leave slide 3 drawn", () => {
		expect(Object.keys(HERO_ASSETS).sort()).toEqual(Object.keys(HERO_ASSET_SLOTS).sort());
		expectShipped(heroAsset, HERO_ASSET_SLOTS, HERO_ASSETS);
		expect(HERO_SLIDES.find((s) => s.key === "studio")?.photo).toEqual({});
	});

	it("resolve a supplied slot to responsive AVIF and WebP sources", () => {
		const asset = heroAsset("wholesaleDesktop", {
			wholesaleDesktop: { kind: "ai-generated", alt: "", focal: { desktop: "70% 40%" } },
		});
		expect(asset).toMatchObject({ slot: "wholesaleDesktop", width: 2880, height: 1620, kind: "ai-generated" });
		expect(asset?.srcSet("avif")).toBe(
			"/hero/wholesale-desktop-1280.avif 1280w, /hero/wholesale-desktop-1920.avif 1920w, /hero/wholesale-desktop-2880.avif 2880w",
		);
		expect(asset?.src).toBe("/hero/wholesale-desktop-2880.webp");
	});

	it("keep the documented proportions: 16:9 for wide slots, 4:5 for portrait ones", () => {
		for (const spec of Object.values(HERO_ASSET_SLOTS)) {
			const ratio = spec.width / spec.height;
			expect([16 / 9, 4 / 5].some((r) => Math.abs(r - ratio) < 0.01)).toBe(true);
			expect(spec.widths.at(-1)).toBe(spec.width);
		}
	});
});

describe("home section assets", () => {
	it("caption, credit and ship every filled slot", () => {
		expect(Object.keys(HOME_ASSETS).sort()).toEqual(Object.keys(HOME_ASSET_SLOTS).sort());
		expectShipped(homeAsset, HOME_ASSET_SLOTS, HOME_ASSETS);
	});

	it("resolve a supplied slot from the home folder, as docs/homepage-assets.md lists", () => {
		const asset = homeAsset("look", { look: { kind: "photograph", alt: "A navy suit", focal: { desktop: "50% 45%" } } });
		expect(asset).toMatchObject({ slot: "look", width: 1600, height: 2000, kind: "photograph" });
		expect(asset?.srcSet("webp")).toBe("/home/look-800.webp 800w, /home/look-1200.webp 1200w, /home/look-1600.webp 1600w");
		for (const spec of Object.values(HOME_ASSET_SLOTS)) expect(spec.widths.at(-1)).toBe(spec.width);
	});

	it("point every section slot at a slot that exists", () => {
		const used = [...JOURNEY.paths, ...OCCASIONS, ...CRAFT_STAGES, ...FACTORY.moments, ...LOOKBOOK]
			.map((x) => x.slot)
			.filter(Boolean);
		used.push(FACTORY.floor, FACTORY.campus.slot, FACTORY.campus.inset);
		for (const slot of used) expect(HOME_ASSET_SLOTS).toHaveProperty(slot);
	});

	it("give every lookbook photograph an occasion that has a filter, and use each photograph once", () => {
		const keys = LOOKBOOK_FILTERS.map((f) => f.key);
		for (const l of LOOKBOOK) expect(keys).toContain(l.occasion);
		expect(new Set(LOOKBOOK.map((l) => l.slot)).size).toBe(LOOKBOOK.length);
		for (const l of LOOKBOOK)
			expect(HOME_ASSET_SLOTS[l.slot].height === HOME_ASSET_SLOTS[l.slot].width).toBe(Boolean(l.square));
	});
});

describe("home content", () => {
	it("only links to pages that exist", () => {
		const links = [
			...JOURNEY.paths.flatMap((p) => [p.primary.to, p.secondary.to]),
			...WHOLESALE_JOURNEY.filter((s) => s.cta).map((s) => s.cta.to),
			...FINAL_ENTRANCES.map((e) => e.to),
		];
		const pages = /^\/(quote|wholesale|products|fabrics|made-to-measure|private-label|suit-studio|journal)(\?|$)/;
		for (const to of links) expect(to).toMatch(pages);
	});

	it("keep the look's hotspots inside the picture, on the drawing and on the photograph", () => {
		const slugs = LOOK.pieces.map((p) => p.slug);
		const spots = [...LOOK.pieces.map((p) => p.spot), ...Object.values(LOOK.photoSpots ?? {})].filter(Boolean);
		for (const spot of spots) {
			expect(spot.x).toBeGreaterThan(0);
			expect(spot.x).toBeLessThan(100);
			expect(spot.y).toBeGreaterThan(0);
			expect(spot.y).toBeLessThan(100);
		}
		for (const slug of Object.keys(LOOK.photoSpots ?? {})) expect(slugs).toContain(slug);
		//? the stock photograph does not show the catalogue's own pieces
		expect(LOOK.photoMatchesCatalogue).toBe(false);
	});
});

describe("brand section labels", () => {
	it("use label styles the Studio offers, and names unique to the demo", () => {
		const styles = LABEL_STYLES.map((l) => l.key);
		for (const l of DEMO_LABELS) expect(styles).toContain(l.style);
		expect(new Set(DEMO_LABELS.map((l) => l.name)).size).toBe(DEMO_LABELS.length);
	});
});
