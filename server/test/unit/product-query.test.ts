import { parseProductQuery, prefixTsQuery, withoutGroup } from "@modules/products/product-query";
import { productOrder, productWhere } from "@modules/products/product-sql";
import { ValidationError } from "@utils/shared/app-errors";
import { describe, expect, it } from "vitest";

const errorsOf = (query: Record<string, unknown>) => {
	try {
		parseProductQuery(query);
	} catch (err) {
		expect(err).toBeInstanceOf(ValidationError);
		return (err as ValidationError).errors ?? {};
	}
	throw new Error("expected a 422");
};

describe("parseProductQuery", () => {
	it("returns empty filters for an empty query", () => {
		expect(parseProductQuery({})).toEqual({
			categories: [],
			collection: null,
			fabric: null,
			sizes: [],
			colors: [],
			fits: [],
			minPrice: null,
			maxPrice: null,
			inStock: false,
			isNew: false,
			q: null,
			sort: null,
		});
	});

	it("splits comma lists, trims, lowercases slugs and drops duplicates", () => {
		const f = parseProductQuery({ category: " Solids,evening,,solids ", color: "Navy, charcoal", fit: "slim,classic" });
		expect(f.categories).toEqual(["solids", "evening"]);
		expect(f.colors).toEqual(["navy", "charcoal"]);
		expect(f.fits).toEqual(["slim", "classic"]);
	});

	it("matches sizes case-insensitively and returns the canonical spelling", () => {
		expect(parseProductQuery({ size: "40r,38S,os,15.5" }).sizes).toEqual(["40R", "38S", "OS", "15.5"]);
	});

	it("reads prices as cents and flags as 1/0/true/false", () => {
		const f = parseProductQuery({ minPrice: "20000", maxPrice: "50000", inStock: "1", isNew: "true" });
		expect(f).toMatchObject({ minPrice: 20000, maxPrice: 50000, inStock: true, isNew: true });
		expect(parseProductQuery({ inStock: "0", isNew: "false" })).toMatchObject({ inStock: false, isNew: false });
	});

	it("treats blank values as not set", () => {
		expect(parseProductQuery({ category: "", minPrice: " ", sort: "", q: "", inStock: "" })).toMatchObject({
			categories: [],
			minPrice: null,
			sort: null,
			q: null,
			inStock: false,
		});
	});

	it("ignores unknown parameters", () => {
		expect(() => parseProductQuery({ page: "2", density: "3", utm_source: "mail" })).not.toThrow();
	});

	it("rejects each bad value with a 422 naming the field", () => {
		const errors = errorsOf({
			sort: "cheapest",
			size: "40R,99X",
			fit: "baggy",
			minPrice: "-5",
			maxPrice: "abc",
			inStock: "yes",
			category: "Solids & more",
			q: "a",
		});
		expect(Object.keys(errors).sort()).toEqual(
			["category.0", "fit.0", "inStock", "maxPrice", "minPrice", "q", "size.1", "sort"].sort(),
		);
		expect(errors["size.1"][0]).toContain("99X");
	});

	it("rejects a price range where min is above max", () => {
		expect(errorsOf({ minPrice: "50000", maxPrice: "20000" })).toHaveProperty("maxPrice");
	});
});

describe("withoutGroup", () => {
	it("clears only the named group", () => {
		const f = parseProductQuery({ category: "solids", size: "40R", minPrice: "100", fabric: "navy-twill" });
		expect(withoutGroup(f, "categories")).toMatchObject({ categories: [], sizes: ["40R"], minPrice: 100 });
		expect(withoutGroup(f, "price")).toMatchObject({ minPrice: null, maxPrice: null, categories: ["solids"] });
		expect(withoutGroup(f, "fabric")).toMatchObject({ fabric: null, sizes: ["40R"] });
	});
});

describe("prefixTsQuery", () => {
	it("turns words into a prefix query and strips punctuation and accents", () => {
		expect(prefixTsQuery("Char flann")).toBe("char:* & flann:*");
		expect(prefixTsQuery("bouclé!! jacket's")).toBe("boucle:* & jacket:* & s:*");
	});

	it("returns null when nothing searchable is left", () => {
		expect(prefixTsQuery("!!! ...")).toBeNull();
	});
});

describe("productWhere", () => {
	it("passes every value as a replacement, never inside the SQL", () => {
		const f = parseProductQuery({ category: "solids", color: "navy", q: "x'; DROP TABLE products; --", minPrice: "1" });
		const w = productWhere(f);
		expect(w.sql).not.toContain("DROP TABLE");
		expect(w.sql).not.toContain("navy");
		expect(w.replacements).toMatchObject({ categories: ["solids"], colors: ["navy"], minPrice: 1 });
	});

	it("checks size and stock on the same variant", () => {
		const w = productWhere(parseProductQuery({ size: "40R", inStock: "1" }));
		expect(w.sql).toMatch(/EXISTS \(SELECT 1 FROM product_variants v WHERE .*v\.size IN \(:sizes\) AND v\.stock > 0/);
	});

	it("leaves variant filters out when the facet joins variants itself", () => {
		const w = productWhere(parseProductQuery({ size: "40R" }), { skipVariantFilters: true });
		expect(w.sql).not.toContain("product_variants");
	});
});

describe("productOrder", () => {
	it("always ends on the id so pages are stable", () => {
		for (const sort of ["newest", "price_asc", "price_desc", "rating", "popular", ""]) {
			expect(productOrder(parseProductQuery({ sort }))).toMatch(/p\.id ASC$/);
		}
	});

	it("orders by relevance when there is a search and no sort", () => {
		expect(productOrder(parseProductQuery({ q: "flannel" }))).toMatch(/^ts_rank/);
		expect(productOrder(parseProductQuery({ q: "flannel", sort: "price_asc" }))).toMatch(/^p\.base_price ASC/);
	});
});
