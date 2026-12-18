import { useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import Button from "@/components/Button/Button";
import { useSubscribeNewsletterMutation } from "@/features/Content/contentApi";
import { cn } from "@/utils/helpers";
import { newsletterError } from "./newsletterError";
import PostageStamp from "./PostageStamp";

/**
 * The newsletter sign-up as a postcard: the address goes on the card, and a sent card turns over to its thank-you side.
 * @param {{ source: "home" | "journal", testId?: string, className?: string }} props
 */
export default function NewsletterCard({ source, testId = "newsletter", className }) {
	const id = useId();
	const reduce = useReducedMotion();
	const [email, setEmail] = useState("");
	const [subscribe, { isLoading, isSuccess, error, reset }] = useSubscribeNewsletterMutation();
	const message = error ? newsletterError(error) : null;

	/** @param {import("react").FormEvent<HTMLFormElement>} e */
	const submit = (e) => {
		e.preventDefault();
		subscribe({ email, source });
	};

	return (
		<div className={cn("[perspective:1600px]", className)} data-testid={testId}>
			<div
				className={cn(
					"relative grid [transform-style:preserve-3d]",
					!reduce && "transition-transform duration-700 ease-out",
					isSuccess && !reduce && "[transform:rotateY(180deg)]",
				)}
			>
				<form
					onSubmit={submit}
					noValidate
					aria-hidden={isSuccess || undefined}
					//? React 18 passes inert through only as a string
					inert={isSuccess ? "" : undefined}
					className={cn(
						"col-start-1 row-start-1 grid gap-8 bg-[#F8F4EC] p-6 text-[#1E1C1A] shadow-2 [backface-visibility:hidden] sm:grid-cols-[1fr_auto] sm:p-10",
						isSuccess && reduce && "invisible",
					)}
				>
					<div className="order-2 sm:order-1">
						<p className="text-2xs uppercase text-[#6B655C]">Post card · letters from the atelier</p>
						<p className="mt-4 max-w-md font-display text-2xl leading-snug sm:text-3xl">
							New cloths, notes on fit and the odd story from the cutting table. About once a month.
						</p>
						<label htmlFor={`${id}-email`} className="mt-8 block text-2xs uppercase text-[#6B655C]">
							To
						</label>
						<input
							id={`${id}-email`}
							type="email"
							name="email"
							autoComplete="email"
							inputMode="email"
							required
							value={email}
							onChange={(e) => {
								setEmail(e.target.value);
								if (error) reset();
							}}
							placeholder="you@yourlabel.com"
							aria-invalid={message ? true : undefined}
							aria-describedby={message ? `${id}-error` : `${id}-note`}
							className="mt-1 h-12 w-full border-0 border-b border-dashed border-[#1E1C1A]/40 bg-transparent px-0 font-display text-2xl outline-none placeholder:text-[#1E1C1A]/30 focus:border-solid focus:border-[#1E1C1A]"
							data-testid={`${testId}-email`}
						/>
						<p id={`${id}-error`} role="alert" className="mt-2 min-h-5 text-sm text-[#A2312B]">
							{message}
						</p>
						<div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
							<Button type="submit" variant="paper" loading={isLoading} data-testid={`${testId}-submit`}>
								Send the card
							</Button>
							<p id={`${id}-note`} className="max-w-xs text-xs text-[#6B655C]">
								Demo: stored in the local database only. No emails are sent.
							</p>
						</div>
					</div>
					<PostageStamp className="order-1 w-24 rotate-3 drop-shadow-md sm:order-2 sm:w-36" />
				</form>

				<div
					aria-hidden={!isSuccess || undefined}
					className={cn(
						"col-start-1 row-start-1 flex flex-col items-center justify-center bg-[#1E1C1A] p-10 text-center text-[#F3EEE4] [backface-visibility:hidden]",
						reduce ? (isSuccess ? "" : "invisible") : "[transform:rotateY(180deg)]",
					)}
				>
					<div role="status" data-testid={`${testId}-done`}>
						{isSuccess && (
							<>
								<span className="mx-auto grid size-20 rotate-[-10deg] place-items-center rounded-full border-2 border-[#CDB98F] text-[10px] uppercase tracking-[0.2em] text-[#CDB98F]">
									Received
								</span>
								<p className="mt-6 font-display text-4xl">Thank you.</p>
								<p className="mt-3 text-sm text-[#F3EEE4]/70">
									You are on the list. In this demo, no letter will actually be sent.
								</p>
							</>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
