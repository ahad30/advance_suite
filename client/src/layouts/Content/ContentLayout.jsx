import { Outlet } from "react-router-dom";

/**
 * Nested inside MainLayout for the reading pages of milestone (g) (Our Story, FAQ, Shipping, Privacy…):
 * a narrow, comfortable text column with the site's header and footer around it.
 */
export default function ContentLayout() {
	return (
		<div className="container-page section-y">
			<div className="mx-auto max-w-3xl" data-testid="content-layout">
				<Outlet />
			</div>
		</div>
	);
}
