import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useHeroCarousel from "./useHeroCarousel";

const INTERVAL = 8000;
const setup = (reduceMotion = false) => renderHook(() => useHeroCarousel({ count: 3, interval: INTERVAL, reduceMotion }));
const advance = (ms) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("useHeroCarousel", () => {
	it("advances every interval and wraps to the first slide", () => {
		const { result } = setup();
		expect(result.current.autoplay).toBe(true);
		advance(INTERVAL - 1);
		expect(result.current.index).toBe(0);
		advance(1);
		expect(result.current.index).toBe(1);
		advance(INTERVAL);
		expect(result.current.index).toBe(2);
		advance(INTERVAL);
		expect(result.current.index).toBe(0);
	});

	it("turns autoplay off after a manual move until play is pressed", () => {
		const { result } = setup();
		act(() => result.current.next());
		expect(result.current.index).toBe(1);
		expect(result.current.autoplay).toBe(false);
		advance(INTERVAL * 3);
		expect(result.current.index).toBe(1);

		act(() => result.current.toggle());
		expect(result.current.autoplay).toBe(true);
		advance(INTERVAL);
		expect(result.current.index).toBe(2);
	});

	it("goes to a chosen slide and back past the first one", () => {
		const { result } = setup();
		act(() => result.current.go(2));
		expect(result.current.index).toBe(2);
		act(() => result.current.next());
		expect(result.current.index).toBe(0);
		act(() => result.current.prev());
		expect(result.current.index).toBe(2);
	});

	it("stops when told to, as a fabric choice does", () => {
		const { result } = setup();
		act(() => result.current.stop());
		advance(INTERVAL * 2);
		expect(result.current.index).toBe(0);
		expect(result.current.autoplay).toBe(false);
	});

	it("holds while a mouse is over the hero and resumes with the time left", () => {
		const { result } = setup();
		advance(5000);
		act(() => result.current.rootProps.onPointerEnter(/** @type {any} */ ({ pointerType: "mouse" })));
		expect(result.current.playing).toBe(false);
		advance(INTERVAL * 2);
		expect(result.current.index).toBe(0);

		act(() => result.current.rootProps.onPointerLeave());
		advance(2999);
		expect(result.current.index).toBe(0);
		advance(1);
		expect(result.current.index).toBe(1);
	});

	it("ignores touch for the hover hold", () => {
		const { result } = setup();
		act(() => result.current.rootProps.onPointerEnter(/** @type {any} */ ({ pointerType: "touch" })));
		expect(result.current.playing).toBe(true);
	});

	it("holds while the tab is hidden", () => {
		const { result } = setup();
		const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
		act(() => document.dispatchEvent(new Event("visibilitychange")));
		advance(INTERVAL * 2);
		expect(result.current.index).toBe(0);

		visibility.mockReturnValue("visible");
		act(() => document.dispatchEvent(new Event("visibilitychange")));
		advance(INTERVAL);
		expect(result.current.index).toBe(1);
		visibility.mockRestore();
	});

	it("never starts by itself under reduced motion, but plays when asked", () => {
		const { result } = setup(true);
		expect(result.current.autoplay).toBe(false);
		advance(INTERVAL * 2);
		expect(result.current.index).toBe(0);

		act(() => result.current.toggle());
		advance(INTERVAL);
		expect(result.current.index).toBe(1);
	});

	it("remembers which slides have been shown", () => {
		const { result } = setup();
		expect(result.current.hasSeen(0)).toBe(true);
		expect(result.current.hasSeen(1)).toBe(false);
		act(() => result.current.go(2));
		expect(result.current.hasSeen(2)).toBe(true);
		expect(result.current.hasSeen(1)).toBe(false);
	});
});
