import { HelmetProvider } from "react-helmet-async";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import { store } from "@/app/store";
import { router } from "@/routes/routes";
import "./App.css";

export default function App() {
	return (
		<Provider store={store}>
			<HelmetProvider>
				<RouterProvider router={router} fallbackElement={<div className="min-h-dvh" aria-busy="true" />} />
			</HelmetProvider>
		</Provider>
	);
}
