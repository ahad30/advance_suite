const moneyFormatters = new Map();

/**
 * Formats integer minor units (cents) as currency: 46500 -> "$465", 46550 -> "$465.50".
 * Whole amounts drop the ".00", which reads better on price tags.
 * @param {number} cents
 * @param {string} [currency]
 * @param {string} [locale]
 * @returns {string}
 */
export function formatMoney(cents, currency = "USD", locale = "en-US") {
	const whole = cents % 100 === 0;
	const key = `${locale}|${currency}|${whole}`;
	if (!moneyFormatters.has(key)) {
		moneyFormatters.set(
			key,
			new Intl.NumberFormat(locale, {
				style: "currency",
				currency,
				minimumFractionDigits: whole ? 0 : 2,
				maximumFractionDigits: 2,
			}),
		);
	}
	return moneyFormatters.get(key).format(cents / 100);
}

/**
 * "11 December 2026"
 * @param {string | Date} value
 * @param {string} [locale]
 * @returns {string}
 */
export const formatDate = (value, locale = "en-GB") =>
	new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
