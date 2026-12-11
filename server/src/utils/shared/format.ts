/** "Navy Twill Blazer — 2026!" -> "navy-twill-blazer-2026". Accents are folded to plain letters. */
export const slugify = (value: string): string =>
	value
		.normalize("NFKD")
		.replace(/[̀-ͯ]/g, "")
		.toLowerCase()
		.replace(/&/g, " and ")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");

export const padNumber = (n: number, width: number): string => String(n).padStart(width, "0");
