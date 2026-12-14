import { Helmet } from "react-helmet-async";
import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

/**
 * @typedef {object} ErrorViewProps
 * @property {number} code
 * @property {string} title
 * @property {string} message
 */

/** @param {ErrorViewProps} props */
export function ErrorView({ code, title, message }) {
	return (
		<section
			className="container-page flex min-h-[60vh] flex-col items-start justify-center py-24"
			data-testid={`error-page-${code}`}
		>
			<Helmet>
				<title>{`${title} | Advance Suite`}</title>
				<meta name="robots" content="noindex" />
			</Helmet>
			<p className="eyebrow">Error {code}</p>
			<h1 className="mt-4 font-display text-display-sm font-medium">{title}</h1>
			<p className="mt-4 max-w-lg text-ink-muted">{message}</p>
			<Link
				to="/"
				className="mt-10 inline-flex h-12 items-center bg-ink px-8 text-sm font-medium uppercase tracking-[0.14em] text-bg transition-colors duration-150 hover:bg-accent"
				data-testid="error-page-home"
			>
				Back to the home page
			</Link>
		</section>
	);
}

/** Route-level 404 (the catch-all route). */
export function NotFound() {
	return (
		<ErrorView
			code={404}
			title="This page has been moved or never existed"
			message="Check the address, or start again from the home page."
		/>
	);
}

/** Router errorElement: a 404 from a loader, or a 500 for anything thrown while rendering. */
export default function ErrorPage() {
	const error = useRouteError();
	if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
	return (
		<ErrorView
			code={500}
			title="Something went wrong on our side"
			message="Please refresh the page. If it keeps happening, contact us and we will look into it."
		/>
	);
}
