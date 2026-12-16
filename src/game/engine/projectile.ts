import { Graphics, Sprite } from "pixi.js";
import { Assets, Texture } from "pixi.js";
import { Physics } from "./tuning";

export interface ArrowOptions {
	x: number;
	y: number;
	direction: 1 | -1;
	power: number;
}

/** A wooden arrow. It flies, falls, spins and sticks. */
export class Arrow {
	readonly sprite: Sprite;
	x: number;
	y: number;
	velocityX: number;
	velocityY: number;
	stuck = false;
	dead = false;

	private lifetime = Physics.ARROW_LIFETIME;
	private previousX: number;
	private previousY: number;

	constructor(options: ArrowOptions) {
		const texture = Assets.get<Texture>("arrow");
		this.sprite = new Sprite(texture);
		this.sprite.anchor.set(0.5, 0.5);
		this.sprite.width = 48;
		this.sprite.height = 24;

		const speed = Physics.ARROW_SPEED * options.power;
		const angle = Physics.ARROW_ANGLE;
		this.x = options.x;
		this.y = options.y;
		this.previousX = options.x;
		this.previousY = options.y;
		this.velocityX = Math.cos(angle) * speed * options.direction;
		this.velocityY = -Math.sin(angle) * speed;

		this.sprite.x = options.x;
		this.sprite.y = options.y;
	}

	step(delta: number, groundY: number): void {
		if (this.stuck || this.dead) return;

		this.previousX = this.x;
		this.previousY = this.y;

		this.velocityY += Physics.ARROW_GRAVITY * delta;
		this.x += this.velocityX * delta;
		this.y += this.velocityY * delta;
		this.lifetime -= delta;

		if (this.y >= groundY) {
			this.y = groundY;
			this.stuck = true;
		}

		if (this.lifetime <= 0) this.dead = true;
	}

	render(alpha: number): void {
		this.sprite.x = this.previousX + (this.x - this.previousX) * alpha;
		this.sprite.y = this.previousY + (this.y - this.previousY) * alpha;

		if (!this.stuck) {
			this.sprite.rotation = Math.atan2(this.velocityY, this.velocityX);
		} else {
			this.sprite.rotation = Math.PI / 2;
			this.sprite.anchor.set(0.5, 0.9);
		}
	}
}

/** Dotted preview of the arrow arc while the bow is charging. */
export class TrajectoryPreview {
	readonly view = new Graphics();

	update(
		originX: number,
		originY: number,
		direction: 1 | -1,
		power: number,
		groundY: number
	): void {
		const graphics = this.view;
		graphics.clear();

		const speed = Physics.ARROW_SPEED * power;
		const angle = Physics.ARROW_ANGLE;
		let x = originX;
		let y = originY;
		const vx = Math.cos(angle) * speed * direction;
		let vy = -Math.sin(angle) * speed;

		const step = 1 / 60;
		let alpha = 0.9;

		for (let index = 0; index < 90; index++) {
			vy += Physics.ARROW_GRAVITY * step;
			x += vx * step;
			y += vy * step;

			if (y >= groundY) break;

			if (index % 3 === 0) {
				graphics.circle(x, y, 3).fill({ color: 0xf2d05a, alpha });
				alpha *= 0.94;
			}
		}
	}
}
