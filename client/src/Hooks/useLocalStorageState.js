import { useCallback, useState } from "react";

const read = (key, fallback) => {
	try {
		const raw = window.localStorage.getItem(key);
		return raw === null ? fallback : JSON.parse(raw);
	} catch {
		return fallback;
	}
};

/**
 * useState that survives reloads. Storage errors (private mode, quota, bad JSON) fall back to memory only.
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @returns {[T, (value: T) => void]}
 */
export default function useLocalStorageState(key, fallback) {
	const [value, setValue] = useState(() => read(key, fallback));
	const save = useCallback(
		(next) => {
			setValue(next);
			try {
				window.localStorage.setItem(key, JSON.stringify(next));
			} catch {
				/* storage unavailable: keep the in-memory value */
			}
		},
		[key],
	);
	return [value, save];
}
