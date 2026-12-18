import { createBrowserRouter } from "react-router-dom";
import MainLayout from "@/layouts/Main/MainLayout";
import ErrorPage, { NotFound } from "@/Shared/ErrorPage/ErrorPage";

/**
 * Loads a page module on first visit (its own chunk) through React Router's `lazy` route option.
 * @param {() => Promise<{ default: import("react").ComponentType }>} load
 */
const page = (load) => () => load().then((m) => ({ Component: m.default }));

//* Each milestone adds its pages here (docs/ROADMAP.md). Owner and portal routes arrive in W2 and W3.
export const routeConfig = [
	{
		path: "/",
		element: <MainLayout />,
		//? only reached when the frame itself fails to render; page errors are caught below, inside the frame
		errorElement: <ErrorPage />,
		children: [
			{
				errorElement: <ErrorPage />,
				children: [
					{ index: true, lazy: page(() => import("@/pages/Home/Home")) },
					{ path: "wholesale", lazy: page(() => import("@/pages/Wholesale/Wholesale")) },
					{ path: "private-label", lazy: page(() => import("@/pages/PrivateLabel/PrivateLabel")) },
					{ path: "about", lazy: page(() => import("@/pages/About/About")) },
					{ path: "made-to-measure", lazy: page(() => import("@/pages/MadeToMeasure/MadeToMeasure")) },
					{ path: "fabrics", lazy: page(() => import("@/pages/Fabrics/Fabrics")) },
					{ path: "fabrics/:slug", lazy: page(() => import("@/pages/Fabrics/FabricDetail")) },
					{ path: "products", lazy: page(() => import("@/pages/Products/Products")) },
					{ path: "products/:slug", lazy: page(() => import("@/pages/ProductDetail/ProductDetail")) },
					{ path: "category/:slug", lazy: page(() => import("@/pages/Products/Products")) },
					{ path: "collections/:slug", lazy: page(() => import("@/pages/Products/Products")) },
					{ path: "suit-studio", lazy: page(() => import("@/pages/SuitStudio/SuitStudio")) },
					{ path: "quote", lazy: page(() => import("@/pages/Quote/Quote")) },
					{ path: "demo", lazy: page(() => import("@/pages/Demo/Demo")) },
					{ path: "journal", lazy: page(() => import("@/pages/Journal/Journal")) },
					{ path: "journal/:slug", lazy: page(() => import("@/pages/Journal/JournalArticle")) },
					{ path: "*", element: <NotFound /> },
				],
			},
		],
	},
];

export const router = createBrowserRouter(routeConfig);
