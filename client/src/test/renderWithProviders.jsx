import { render } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { makeStore } from "@/app/store";

/**
 * Renders a component with a fresh Redux store, Helmet and a router at `route`.
 * @param {import("react").ReactElement} ui
 * @param {{ route?: string, store?: import("@/app/store").AppStore }} [options]
 */
export function renderWithProviders(ui, { route = "/", store = makeStore() } = {}) {
	return {
		store,
		...render(
			<Provider store={store}>
				<HelmetProvider>
					<MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
				</HelmetProvider>
			</Provider>,
		),
	};
}

/**
 * A fetch stub that answers with JSON.
 * @param {unknown} body
 * @param {number} [status]
 */
export const jsonResponse = (body, status = 200) =>
	new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
