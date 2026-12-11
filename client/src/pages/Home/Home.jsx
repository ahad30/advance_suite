import { Helmet } from "react-helmet-async";
import { useGetHealthQuery } from "@/features/System/systemApi";

/**
 * Milestone (a) shell: proves the client reaches the API and its database. Milestone (c) replaces it with the real home page.
 */
export default function Home() {
	const { data, isLoading, isError } = useGetHealthQuery();

	let status = "Checking the API…";
	let tone = "text-ink-muted";
	if (data) {
		status = `API connected · database ${data.database} · ${data.env}`;
		tone = "text-success";
	} else if (isError) {
		status = "API unreachable. Is the server running on port 5000?";
		tone = "text-danger";
	}

	return (
		<>
			<Helmet>
				<title>Advance Suite | Tailoring</title>
			</Helmet>
			<section className="container-page py-24 md:py-32">
				<p className="eyebrow">Phase 1 · Milestone a</p>
				<h1 className="mt-4 max-w-3xl font-display text-display-md font-medium">Tailoring, cut with quiet intent.</h1>
				<p className="mt-6 max-w-xl text-lg text-ink-muted">
					The storefront is being built. This page confirms the client, the API and the database are talking to each
					other.
				</p>
				<p
					className={`mt-10 text-sm font-medium ${tone}`}
					role="status"
					aria-busy={isLoading}
					data-testid="health-status"
				>
					{status}
				</p>
			</section>
		</>
	);
}
