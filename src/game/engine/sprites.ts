import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { Assets } from "pixi.js";
import { AnimationClip, createClip, tileBand } from "./animation";
import {
	enemyFrames,
	npcFrames,
	playerFrames,
	worldTiles,
} from "./assets";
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

/** Builds a Pixi sprite for a frame, scaled by an integer factor. */
export function createSprite(
	url: string,
	options: { scale?: number; anchor?: number } = {}
): Sprite {
	const texture = Assets.get<Texture>(url);
	const sprite = new Sprite(texture);
	const scale = options.scale ?? 3;
	sprite.scale.set(scale);
	sprite.anchor.set(0.5, options.anchor ?? 0.5);
	return sprite;
}

export const playerClips = (): Record<string, AnimationClip> => ({
	idle: createClip(playerFrames.idle, 5),
	run: createClip(playerFrames.walk, 11),
	jump: createClip(playerFrames.jump, 1, false),
	fall: createClip(playerFrames.fall, 1, false),
});

export const enemyClips = (
	kind: "slime" | "eye" | "alien",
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

export const npcClips = (kind: "angela" | "conde"): AnimationClip =>
	createClip(npcFrames[kind], 5);

/** Draws a ground band plus the earth under it. */
export function drawGround(
	container: Container,
	options: { x: number; y: number; width: number }
): void {
	tileBand(container, worldTiles.ground, {
		x: options.x,
		y: options.y,
		width: options.width,
		scale: 2,
	});
	tileBand(container, worldTiles.subground, {
		x: options.x,
		y: options.y + 28,
		width: options.width,
		scale: 2,
	});
}

/** Draws the water that fills a pit. */
export function drawWater(
	container: Container,
	options: { x: number; y: number; width: number }
): void {
	tileBand(container, worldTiles.water, {
		x: options.x,
		y: options.y + 4,
		width: options.width,
		scale: 2,
	});
	tileBand(container, worldTiles.waterDeep, {
		x: options.x,
		y: options.y + 40,
		width: options.width,
		scale: 2,
	});
}

export function drawPlatform(
	container: Container,
	options: { x: number; y: number; width: number }
): void {
	tileBand(container, worldTiles.platform, {
		x: options.x,
		y: options.y,
		width: options.width,
		scale: 2,
	});
}

/** Repeating backdrop that scrolls slower than the level. */
export function drawBackdrop(
	container: Container,
	url: string,
	options: { width: number; height: number; scale: number }
): void {
	const texture = Assets.get<Texture>(url);
	const tileWidth = texture.orig.width * options.scale;
	const count = Math.ceil(options.width / tileWidth) + 1;

	for (let index = 0; index < count; index++) {
		const sprite = new Sprite(texture);
		sprite.x = index * tileWidth;
		sprite.y = 0;
		sprite.width = tileWidth;
		sprite.height = options.height;
		container.addChild(sprite);
	}
}

/** Nine-slice style pixel panel drawn with primitives, used for the HUD glow. */
export function createGlow(width: number, height: number, color: number): Graphics {
	const graphics = new Graphics();
	graphics.roundRect(0, 0, width, height, 4).fill({ color, alpha: 0.18 });
	return graphics;
}
