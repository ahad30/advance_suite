import { padNumber } from "@utils/shared/format";

export const ORDER_NUMBER_PREFIX = "AS";
export const ORDER_NUMBER_PATTERN = /^AS-\d{4}-\d{6,}$/;

/** AS-2026-000123: the year the order was placed plus the next value of the order_number_seq sequence. */
export const formatOrderNumber = (sequence: number, placedAt: Date = new Date()): string =>
	`${ORDER_NUMBER_PREFIX}-${placedAt.getUTCFullYear()}-${padNumber(sequence, 6)}`;
