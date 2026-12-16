import { AnimationClip, createClip } from "./animation";
import { enemyFrames } from "./assets";
import manifest from "../../assets/sprites/manifest.json";

export interface SpriteMetrics {
	width: number;
	height: number;
	feet: number;
	artWidth: number;
	artHeight: number;
}

const metrics = manifest as unknown as Record<string, SpriteMetrics>;

export function spriteMetrics(name: string): SpriteMetrics {
	const entry = metrics[name];
	if (!entry) throw new Error(`Unknown sprite ${name}`);
	return entry;
}

export const enemyClips = (
	kind: "slime" | "eye" | "alien" | "conde",
	variant = 0
): Record<string, AnimationClip> => {
	const frames =
		kind === "alien" ? enemyFrames.aliens[variant % 4] : enemyFrames[kind];
	return {
		idle: createClip(frames.idle, kind === "eye" ? 6 : 5),
		run: createClip(frames.run, kind === "eye" ? 6 : 8),
		jump: createClip(frames.jump, 1, false),
		fall: createClip(frames.fall, 1, false),
	};
};
