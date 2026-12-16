import { Application, Container, Sprite } from "pixi.js";
import { Assets, Texture } from "pixi.js";
import { backgrounds, itemFrames, worldTiles } from "./assets";
import { tileBand } from "./animation";
import type { LevelDefinition } from "../content/levels";
import { Platform } from "./actor";
import { Layout } from "./tuning";

export interface View {
	width: number;
	height: number;
	groundY: number;
}

export function readView(): View {
	const height = window.innerHeight;
	return {
		width: window.innerWidth,
		height,
		groundY: height - Layout.GROUND_SURFACE_OFFSET,
	};
}

export interface LevelScene {
	readonly stage: Container;
	readonly world: Container;
	readonly backdrop: Container;
	readonly platforms: Platform[];
	/** Moves the visuals of the platforms that travel. */
	sync(): void;
	destroy(): void;
}

/** Builds every static visual of a level and returns its walkable platforms. */
export function buildLevelScene(
	app: Application,
	level: LevelDefinition,
	view: View
): LevelScene {
	const stage = new Container();
	const backdrop = new Container();
	const world = new Container();

	stage.addChild(backdrop);
	stage.addChild(world);
	app.stage.addChild(stage);

	drawBackdrop(backdrop, view, level.width, (level.id - 1) % backgrounds.length);
	const backdropSprites = backdrop.children as Sprite[];
	let frames = 0;

	const platforms: Platform[] = [];

	for (const [from, to] of level.ground) {
		tileBand(world, worldTiles.ground, {
			x: from,
			y: view.groundY,
			width: to - from,
			scale: Layout.TILE_SCALE,
		});
		tileBand(world, worldTiles.subground, {
			x: from,
			y: view.groundY + Layout.GROUND_TILE_HEIGHT,
			width: to - from,
			scale: Layout.TILE_SCALE,
		});
		platforms.push({ x: from, y: view.groundY, width: to - from, height: 64 });
	}

	const gaps = pitRanges(level);
	for (const [from, to] of gaps) {
		tileBand(world, worldTiles.water, {
			x: from,
			y: view.groundY + 6,
			width: to - from,
			scale: Layout.TILE_SCALE,
		});
		tileBand(world, worldTiles.waterDeep, {
			x: from,
			y: view.groundY + 42,
			width: to - from,
			scale: Layout.TILE_SCALE,
		});
	}

	const movers: Array<{ platform: Platform; holder: Container }> = [];

	for (const platform of level.platforms ?? []) {
		const y = view.groundY - platform.dy;
		const holder = new Container();
		tileBand(holder, worldTiles.platform, {
			x: 0,
			y: -18,
			width: platform.width,
			scale: Layout.TILE_SCALE,
		});
		holder.x = platform.x;
		holder.y = y;
		world.addChild(holder);

		const solid: Platform = {
			x: platform.x,
			y,
			width: platform.width,
			height: 18,
			oneWay: true,
		};

		if (platform.move) {
			const axis = platform.move.axis ?? "x";
			solid.motion = {
				axis,
				origin: axis === "x" ? platform.x : y,
				range: platform.move.range,
				speed: platform.move.speed,
				direction: 1,
			};
		}

		platforms.push(solid);
		movers.push({ platform: solid, holder });
	}

	return {
		stage,
		world,
		backdrop,
		platforms,
		sync: () => {
			for (const { platform, holder } of movers) {
				holder.x = platform.x;
				holder.y = platform.y;
			}

			frames += 1;
			if (frames === 3) refreshBackdrop(backdropSprites);
		},
		destroy: () => {
			app.stage.removeChild(stage);
			stage.destroy({ children: true });
		},
	};
}

function drawBackdrop(
	container: Container,
	view: View,
	levelWidth: number,
	background: number
): void {
	const texture = Assets.get<Texture>(backgrounds[background % backgrounds.length]);
	const scale = view.height / texture.orig.height;
	const tileWidth = texture.orig.width * scale;
	const total = Math.ceil(levelWidth * 0.35 + view.width);
	const count = Math.ceil(total / tileWidth) + 1;

	for (let index = 0; index < count; index++) {
		const sprite = new Sprite(texture);
		sprite.x = index * tileWidth;
		sprite.y = 0;
		sprite.width = tileWidth;
		sprite.height = view.height;
		container.addChild(sprite);
	}
}

/**
 * The backdrop texture can upload as black on the first frames of a level, so
 * it is rebuilt from its image once the scene has been drawn a few times.
 */
function refreshBackdrop(sprites: Sprite[]): void {
	const resource = sprites[0]?.texture.source.resource;
	if (!resource) return;
	const texture = Texture.from(resource);
	for (const sprite of sprites) sprite.texture = texture;
}

/** Every x range that is not walkable ground, including both level ends. */
export function pitRanges(level: LevelDefinition): Array<[number, number]> {
	const ranges: Array<[number, number]> = [];
	let cursor = 0;

	for (const [from, to] of [...level.ground].sort((a, b) => a[0] - b[0])) {
		if (from > cursor) ranges.push([cursor, from]);
		cursor = Math.max(cursor, to);
	}

	if (cursor < level.width) ranges.push([cursor, level.width]);
	return ranges;
}

/** Sprite for the level exit, drawn at the world position. */
export function createExitSprite(view: View, x: number, dy: number): Sprite {
	const sprite = new Sprite(Assets.get<Texture>(itemFrames.gem));
	sprite.anchor.set(0.5, 1);
	sprite.width = 40;
	sprite.height = 40;
	sprite.x = x;
	sprite.y = view.groundY - dy;
	return sprite;
}
