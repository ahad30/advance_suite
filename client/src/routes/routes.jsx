import { createBrowserRouter } from "react-router-dom";
import MainLayout from "@/layouts/Main/MainLayout";
import ErrorPage, { NotFound } from "@/Shared/ErrorPage/ErrorPage";

/**
 * Loads a page module on first visit (its own chunk) through React Router's `lazy` route option.
 * @param {() => Promise<{ default: import("react").ComponentType }>} load
 */
const page = (load) => () => load().then((m) => ({ Component: m.default }));

//* Each milestone adds its pages here. Account and dashboard routes go inside <RequireAuth> in Phase 2/3.
export const routeConfig = [
	{
		path: "/",
		element: <MainLayout />,
		errorElement: <ErrorPage />,
		children: [
			{ index: true, lazy: page(() => import("@/pages/Home/Home")) },
			{ path: "*", element: <NotFound /> },
		],
	},
];

export const router = createBrowserRouter(routeConfig);
