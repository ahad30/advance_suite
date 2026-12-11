/**
 * @typedef {object} RequireAuthProps
 * @property {import("react").ReactNode} children
 * @property {string[]} [roles] Roles allowed through, once Phase 2 adds accounts
 */

/**
 * Route guard placeholder. Phase 1 has no accounts, so it renders its children; Phase 2 replaces the body with a
 * session check that redirects to /login (and a role check for the Phase 3 dashboard).
 * @param {RequireAuthProps} props
 */
export default function RequireAuth({ children }) {
	return children;
}
