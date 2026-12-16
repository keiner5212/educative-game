import { Application, Assets, Container, Sprite, Texture } from "pixi.js";

export interface AnimationClip {
	readonly frames: readonly Texture[];
	readonly framesPerSecond: number;
	readonly loop: boolean;
	/** The jacket of the hero, drawn over the body with the colour of the outfit. */
	readonly costumeFrames?: readonly Texture[];
}

export function createClip(
	urls: readonly string[],
	framesPerSecond: number,
	loop = true,
	costumeUrls?: readonly string[]
): AnimationClip {
	return {
		frames: urls.map((url) => Assets.get<Texture>(url)),
		framesPerSecond,
		loop,
		costumeFrames: costumeUrls?.map((url) => Assets.get<Texture>(url)),
	};
}

export class AnimationPlayer {
	private frameIndex = 0;
	private elapsed = 0;

	constructor(private clip: AnimationClip) { }

	setClip(clip: AnimationClip): void {
		if (clip === this.clip) return;
		this.clip = clip;
		this.reset();
	}

	reset(): void {
		this.frameIndex = 0;
		this.elapsed = 0;
	}

	update(deltaSeconds: number, sprite: Sprite, costume?: Sprite): void {
		const frames = this.clip.frames;
		if (frames.length === 0) return;

		const frameDuration = 1 / this.clip.framesPerSecond;
		this.elapsed += deltaSeconds;

		while (this.elapsed >= frameDuration) {
			this.elapsed -= frameDuration;
			if (this.frameIndex + 1 < frames.length) {
				this.frameIndex += 1;
			} else if (this.clip.loop) {
				this.frameIndex = 0;
			} else {
				break;
			}
		}

		const texture = frames[this.frameIndex];
		if (sprite.texture !== texture) sprite.texture = texture;

		const costumeTexture = this.clip.costumeFrames?.[this.frameIndex];
		if (costume && costumeTexture && costume.texture !== costumeTexture) {
			costume.texture = costumeTexture;
		}
	}
}

/** Looping sprite used by cutscenes and decorations. */
export class SceneSprite {
	readonly sprite: Sprite;
	private readonly player: AnimationPlayer;
	private readonly onTick: (ticker: { deltaMS: number }) => void;

	constructor(
		private readonly app: Application,
		urls: string[],
		framesPerSecond: number,
		options: { x: number; y: number; width: number; height: number; anchor?: number }
	) {
		const clip = createClip(urls, framesPerSecond);
		this.sprite = new Sprite(clip.frames[0]);
		this.sprite.anchor.set(0.5, options.anchor ?? 0.5);
		this.sprite.width = options.width;
		this.sprite.height = options.height;
		this.sprite.x = options.x;
		this.sprite.y = options.y;
		this.player = new AnimationPlayer(clip);

		this.onTick = (ticker: { deltaMS: number }) => {
			this.player.update(ticker.deltaMS / 1000, this.sprite);
		};
		app.ticker.add(this.onTick);
	}

	dispose(): void {
		this.app.ticker.remove(this.onTick);
	}
}

/**
 * Preloads textures and applies the pixel-art scale mode once.
 *
 * The images are decoded with HTMLImageElement and without workers: the
 * ImageBitmap path of this Pixi version mixes up the bitmaps of a batch.
 */
export async function loadTextures(
	urls: readonly string[],
	onProgress?: (ratio: number) => void,
	scaleMode: "nearest" | "linear" = "nearest"
): Promise<void> {
	if (urls.length === 0) return;

	await Assets.init({
		preferences: { preferCreateImageBitmap: false, preferWorkers: false },
	});
	await Assets.load([...urls], (progress) => onProgress?.(progress));

	for (const url of urls) {
		Assets.get<Texture>(url).source.scaleMode = scaleMode;
	}
}

/** Draws a tile repeated across a horizontal band. */
export function tileBand(
	container: Container,
	url: string,
	options: { x: number; y: number; width: number; scale: number }
): void {
	const texture = Assets.get<Texture>(url);
	const tileWidth = Math.round(texture.orig.width * options.scale);
	const tileHeight = Math.round(texture.orig.height * options.scale);
	const count = Math.max(1, Math.floor(options.width / tileWidth));

	for (let index = 0; index < count; index++) {
		const sprite = new Sprite(texture);
		sprite.x = options.x + index * tileWidth;
		sprite.y = options.y;
		sprite.width = tileWidth;
		sprite.height = tileHeight;
		container.addChild(sprite);
	}
}
