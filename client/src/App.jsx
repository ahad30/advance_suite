import { HelmetProvider } from "react-helmet-async";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import Toaster from "@/components/Toast/Toaster";
import { TooltipProvider } from "@/components/Tooltip/Tooltip";
import { store } from "@/app/store";
import { router } from "@/routes/routes";
import "./App.css";

export default function App() {
	return (
		<Provider store={store}>
			<HelmetProvider>
				<TooltipProvider delayDuration={300}>
					<RouterProvider router={router} fallbackElement={<div className="min-h-dvh" aria-busy="true" />} />
					<Toaster />
				</TooltipProvider>
			</HelmetProvider>
		</Provider>
	);
}
