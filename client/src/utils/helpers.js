/**
 * Joins class names, skipping false, null, undefined and "".
 * @param {...(string | false | null | undefined)} parts
 * @returns {string}
 */
export const cn = (...parts) => parts.filter(Boolean).join(" ");

/**
 * "1 product" / "6 products"
 * @param {number} n
 * @param {string} singular
 * @param {string} [plural]
 */
export const pluralize = (n, singular, plural = `${singular}s`) => `${n} ${n === 1 ? singular : plural}`;
