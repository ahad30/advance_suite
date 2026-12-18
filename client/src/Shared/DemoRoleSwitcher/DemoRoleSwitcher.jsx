import { useLocation, useNavigate } from "react-router-dom";
import { useGetDemoRoleQuery, useSetDemoRoleMutation } from "@/features/Demo/demoApi";
import { DEMO_ROLE_OPTIONS } from "@/utils/ownerLabels";
import { cn } from "@/utils/helpers";

/** "Viewing as" picker for the demo; hidden entirely when the server runs without DEMO_MODE. */
export default function DemoRoleSwitcher({ className }) {
	const { data, isError } = useGetDemoRoleQuery();
	const [setRole, { isLoading }] = useSetDemoRoleMutation();
	const navigate = useNavigate();
	const { pathname } = useLocation();
	if (isError || !data) return null;

	const change = async (role) => {
		await setRole(role).unwrap();
		if (role === "owner") navigate("/owner");
		else if (pathname.startsWith("/owner")) navigate("/");
	};

	return (
		<label className={cn("inline-flex items-center gap-1.5 whitespace-nowrap", className)}>
			<span>Demo role:</span>
			<select
				value={data.role}
				disabled={isLoading}
				onChange={(e) => change(e.target.value)}
				className="rounded-sm border border-[#F3EEE4]/40 bg-transparent px-1.5 py-0.5 text-[11px] text-[#F3EEE4] focus:outline focus:outline-2 focus:outline-brass [&>option]:text-[#0C0E14]"
				data-testid="demo-role-switch"
			>
				{DEMO_ROLE_OPTIONS.map((o) => (
					<option key={o.key} value={o.key}>
						{o.label}
					</option>
				))}
			</select>
		</label>
	);
}
