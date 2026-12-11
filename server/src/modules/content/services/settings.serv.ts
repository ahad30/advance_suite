import configs from "@configs/config";
import { SettingModel } from "@models/index";
import { BASE_SETTINGS } from "../../../seeders/base.seed";

export interface PublicSettings {
	currency: string;
	freeShippingThreshold: number;
	shippingRates: { standard: number; express: number };
	announcements: string[];
}

/**
 * GET /settings/public: only what the storefront shows. Tax, bulk tiers and made-to-measure pricing stay server-side.
 * A missing row falls back to the base seed's value, so a fresh database still answers.
 */
async function publicSettings(): Promise<PublicSettings> {
	const rows = await SettingModel.findAll({
		where: { key: ["free_shipping_threshold", "shipping_rates", "announcements"] },
	});
	const value = new Map(rows.map((r) => [r.key, r.value]));
	return {
		currency: configs.CURRENCY,
		freeShippingThreshold: (value.get("free_shipping_threshold") ?? BASE_SETTINGS.free_shipping_threshold) as number,
		shippingRates: (value.get("shipping_rates") ?? BASE_SETTINGS.shipping_rates) as PublicSettings["shippingRates"],
		announcements: (value.get("announcements") ?? BASE_SETTINGS.announcements) as string[],
	};
}

export const SettingsServ = { publicSettings };
