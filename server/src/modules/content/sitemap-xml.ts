export interface SitemapEntry {
	path: string;
	lastModified?: Date | null;
}

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
export const escapeXml = (s: string) => s.replace(/[&<>"']/g, (c) => XML_ESCAPES[c]);

/** A sitemaps.org urlset; `lastmod` is the date only, which is all search engines use. */
export function buildSitemapXml(baseUrl: string, entries: SitemapEntry[]): string {
	const base = baseUrl.replace(/\/+$/, "");
	const urls = entries.map((e) => {
		const lastmod = e.lastModified ? `<lastmod>${e.lastModified.toISOString().slice(0, 10)}</lastmod>` : "";
		return `<url><loc>${escapeXml(base + e.path)}</loc>${lastmod}</url>`;
	});
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}
