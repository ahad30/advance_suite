import { Briefcase } from "lucide-react";
import Button from "@/components/Button/Button";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetDemoRoleQuery, useSetDemoRoleMutation } from "@/features/Demo/demoApi";

/** Shows the owner pages only to the owner demo role; anyone else gets a one-click switch. */
export default function OwnerGate({ children }) {
	const { data, isLoading, isError } = useGetDemoRoleQuery();
	const [setRole, { isLoading: switching }] = useSetDemoRoleMutation();

	if (isLoading) return <Skeleton className="h-64 w-full" />;
	if (isError || !data) {
		return (
			<p className="py-20 text-center text-ink-muted" data-testid="owner-unavailable">
				The owner dashboard is only available when the demo mode is on.
			</p>
		);
	}
	if (data.role !== "owner") {
		return (
			<div className="mx-auto max-w-md py-20 text-center" data-testid="owner-gate">
				<Briefcase className="mx-auto size-8 text-brass" aria-hidden />
				<h1 className="mt-4 font-display text-3xl">Owner dashboard</h1>
				<p className="mt-3 text-ink-muted">
					This is the manufacturer&rsquo;s side of the demo. Switch the demo role to Owner to see the requests that came
					in.
				</p>
				<Button className="mt-6" loading={switching} onClick={() => setRole("owner")} data-testid="owner-gate-switch">
					View as Owner
				</Button>
			</div>
		);
	}
	return children;
}
