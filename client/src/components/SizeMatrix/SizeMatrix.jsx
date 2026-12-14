import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import { checkLine, distributeEvenly } from "@/utils/quoteRules";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} SizeMatrixProps
 * @property {string[]} sizes The size run shown, in order
 * @property {Record<string, number>} value Quantity per size; missing sizes count as 0
 * @property {(next: Record<string, number>) => void} onChange
 * @property {import("@/utils/quoteRules").WholesaleRules} rules
 * @property {string} [testId] Prefix for data-testid values
 * @property {string} [caption]
 */

const clamp = (n) => Math.max(0, Math.min(5000, Math.round(Number.isFinite(n) ? n : 0)));

/** An editable quantity per size, with live totals and the configured minimums. */
export default function SizeMatrix({ sizes, value, onChange, rules, testId = "size-matrix", caption = "Quantity per size" }) {
	const id = useId();
	const [fillTotal, setFillTotal] = useState("");
	const { total, lineError, sizeErrors } = checkLine({ sizes: value }, rules);
	const regulars = sizes.filter((s) => s.endsWith("R"));
	const fillSizes = regulars.length >= 3 ? regulars : sizes;
	const set = (size, qty) => onChange({ ...value, [size]: clamp(qty) });

	return (
		<fieldset className="min-w-0" data-testid={testId}>
			<legend className="text-xs font-medium uppercase tracking-[0.12em] text-ink">{caption}</legend>
			<div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
				{sizes.map((size) => {
					const qty = value[size] ?? 0;
					const error = sizeErrors[size];
					const inputId = `${id}-${size}`;
					return (
						<div
							key={size}
							className={cn(
								"flex flex-col border bg-bg p-2 transition-colors",
								error ? "border-danger" : qty > 0 ? "border-ink" : "border-line",
							)}
						>
							<label htmlFor={inputId} className="text-center text-xs font-medium tracking-[0.08em] text-ink">
								{size}
							</label>
							<div className="mt-1 flex items-center">
								<button
									type="button"
									onClick={() => set(size, qty - 1)}
									disabled={qty === 0}
									aria-label={`One fewer in ${size}`}
									className="grid size-8 shrink-0 place-items-center text-ink-muted hover:text-ink disabled:opacity-30"
								>
									<Minus className="size-3.5" aria-hidden="true" />
								</button>
								<input
									id={inputId}
									type="number"
									inputMode="numeric"
									min={0}
									max={5000}
									value={qty === 0 ? "" : qty}
									placeholder="0"
									onChange={(e) => set(size, e.target.value === "" ? 0 : Number(e.target.value))}
									aria-invalid={error ? true : undefined}
									aria-describedby={error ? `${inputId}-error` : undefined}
									className="h-8 w-full min-w-0 bg-transparent text-center text-sm tabular-nums text-ink [appearance:textfield] focus-visible:outline focus-visible:outline-1 focus-visible:outline-ink [&::-webkit-inner-spin-button]:appearance-none"
									data-testid={`${testId}-input-${size}`}
								/>
								<button
									type="button"
									onClick={() => set(size, qty + 1)}
									aria-label={`One more in ${size}`}
									className="grid size-8 shrink-0 place-items-center text-ink-muted hover:text-ink"
								>
									<Plus className="size-3.5" aria-hidden="true" />
								</button>
							</div>
							{error && (
								<p id={`${inputId}-error`} className="mt-1 text-center text-[11px] leading-tight text-danger">
									{error}
								</p>
							)}
						</div>
					);
				})}
			</div>

			<div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
				<p className="text-sm" aria-live="polite" data-testid={`${testId}-total`}>
					<span className="font-display text-2xl tabular-nums text-ink">{total}</span>{" "}
					<span className="text-ink-muted">pieces</span>
					{lineError ? (
						<span className="mt-1 block text-xs text-warning">{lineError} (demonstration minimum)</span>
					) : (
						<span className="mt-1 block text-xs text-success">Meets the demonstration minimums</span>
					)}
				</p>
				<form
					className="flex items-end gap-2"
					onSubmit={(e) => {
						e.preventDefault();
						const n = clamp(Number(fillTotal));
						if (n > 0) onChange(distributeEvenly(n, fillSizes));
					}}
				>
					<label className="flex flex-col gap-1 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
						Spread a total
						<input
							type="number"
							min={1}
							max={5000}
							inputMode="numeric"
							value={fillTotal}
							onChange={(e) => setFillTotal(e.target.value)}
							className="h-9 w-24 border border-line bg-bg px-2 text-sm text-ink focus-visible:border-ink focus-visible:outline-none"
							data-testid={`${testId}-fill-total`}
						/>
					</label>
					<button
						type="submit"
						className="h-9 border border-ink px-3 text-[11px] font-medium uppercase tracking-[0.12em] hover:bg-ink hover:text-bg"
						data-testid={`${testId}-fill`}
					>
						Spread over {fillSizes[0]}–{fillSizes.at(-1)}
					</button>
					{total > 0 && (
						<button
							type="button"
							onClick={() => onChange({})}
							className="h-9 px-2 text-[11px] uppercase tracking-[0.12em] text-ink-muted underline-offset-4 hover:text-ink hover:underline"
							data-testid={`${testId}-clear`}
						>
							Clear
						</button>
					)}
				</form>
			</div>
		</fieldset>
	);
}
