//* A seeded generator so every demo seed (and every CI run) produces identical data

export interface Rng {
	next(): number;
	int(min: number, max: number): number;
	pick<T>(items: readonly T[]): T;
	weighted<T>(items: readonly (readonly [T, number])[]): T;
	chance(probability: number): boolean;
	shuffle<T>(items: readonly T[]): T[];
}

export function createRng(seed: number): Rng {
	let state = seed >>> 0;
	//? mulberry32
	const next = () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
	return {
		next,
		int,
		pick: (items) => items[int(0, items.length - 1)],
		weighted: (items) => {
			const total = items.reduce((s, [, w]) => s + w, 0);
			let roll = next() * total;
			for (const [value, weight] of items) {
				roll -= weight;
				if (roll < 0) return value;
			}
			return items[items.length - 1][0];
		},
		chance: (p) => next() < p,
		shuffle: (items) => {
			const copy = [...items];
			for (let i = copy.length - 1; i > 0; i--) {
				const j = int(0, i);
				[copy[i], copy[j]] = [copy[j], copy[i]];
			}
			return copy;
		},
	};
}
