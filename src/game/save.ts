/**
 * Progress of the player, kept in localStorage so the level screen, the stars
 * and the diamonds survive a reload.
 */

import { Gameplay } from "./engine/tuning";

const KEY = "enigma-world-save";

export interface SaveData {
	hero: string;
	/** Best run of every level, by level id. */
	stars: Record<number, number>;
	diamonds: number;
	/** The coins of the road, they pay the clothes of the shop. */
	coins: number;
	/** The id of the outfit the hero wears. */
	outfit: string;
	livesBonus: number;
	wildcards: number;
	seenIntro: boolean;
	seenEnding: boolean;
}

const EMPTY: SaveData = {
	hero: "",
	stars: {},
	diamonds: 0,
	coins: 0,
	outfit: "real",
	livesBonus: 0,
	wildcards: 0,
	seenIntro: false,
	seenEnding: false,
};

export function loadSave(): SaveData {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return { ...EMPTY, stars: {} };
		const parsed = JSON.parse(raw) as Partial<SaveData>;
		return {
			hero: typeof parsed.hero === "string" ? parsed.hero : "",
			stars: parsed.stars && typeof parsed.stars === "object" ? { ...parsed.stars } : {},
			diamonds: Number.isFinite(parsed.diamonds) ? Number(parsed.diamonds) : 0,
			coins: Number.isFinite(parsed.coins) ? Number(parsed.coins) : 0,
			outfit: typeof parsed.outfit === "string" ? parsed.outfit : "real",
			livesBonus: Number.isFinite(parsed.livesBonus) ? Number(parsed.livesBonus) : 0,
			wildcards: Number.isFinite(parsed.wildcards) ? Number(parsed.wildcards) : 0,
			seenIntro: parsed.seenIntro === true,
			seenEnding: parsed.seenEnding === true,
		};
	} catch {
		return { ...EMPTY, stars: {} };
	}
}

export function writeSave(save: SaveData): void {
	localStorage.setItem(KEY, JSON.stringify(save));
}

export function starsOf(save: SaveData, levelId: number): number {
	return save.stars[levelId] ?? 0;
}

/** The first level is always open; the rest need two stars on the one before. */
export function isUnlocked(save: SaveData, levelId: number): boolean {
	if (levelId <= 1) return true;
	return starsOf(save, levelId - 1) >= Gameplay.STARS_TO_UNLOCK;
}

/** Keeps the best run and returns the stars that are new. */
export function recordRun(save: SaveData, levelId: number, stars: number): number {
	const best = starsOf(save, levelId);
	if (stars <= best) return 0;
	save.stars[levelId] = stars;
	return stars - best;
}
