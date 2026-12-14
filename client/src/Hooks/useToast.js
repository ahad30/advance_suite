import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { showToast } from "@/features/UI/uiSlice";

/**
 * Returns a function that shows a toast: `toast({ title: "Added to cart", tone: "success" })`.
 * @returns {(toast: { title: string, description?: string, tone?: import("@/features/UI/uiSlice").ToastTone }) => void}
 */
export default function useToast() {
	const dispatch = useDispatch();
	return useCallback((toast) => dispatch(showToast(toast)), [dispatch]);
}
