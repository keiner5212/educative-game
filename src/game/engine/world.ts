import { Application, Ticker } from "pixi.js";
import {
	Actor,
	ActorContext,
	EnemyActor,
	Platform,
	PlayerActor,
} from "./actor";
import { Input } from "./input";
import { Arrow } from "./projectile";
import { Physics } from "./tuning";
import { actorBox, boxesOverlap, Box } from "./utils";

export interface WorldOptions {
	app: Application;
	input: Input;
	platforms: Platform[];
	levelWidth: number;
	groundY: number;
	killLine: number;
	onJump?: (player: PlayerActor) => void;
	onShoot?: (player: PlayerActor, power: number) => void;
	onPickup?: (pickup: Pickup) => void;
	onSwitchActivated?: (target: Switch) => void;
	onPlayerHit?: (enemy: EnemyActor) => void;
	onFell?: (player: PlayerActor) => void;
	onEnemyDefeated?: (enemy: EnemyActor) => void;
}

export type PickupKind = "coin" | "star" | "diamond";

export interface Pickup {
	readonly box: Box;
	readonly kind: PickupKind;
	collected: boolean;
}

export interface Switch {
	readonly id: string;
	readonly box: Box;
	active: boolean;
}

export interface Door {
	readonly id: string;
	readonly box: Box;
	readonly opensWith: string;
	open: boolean;
}

/**
 * Fixed timestep simulation. The ticker accumulates real time and runs the
 * physics in 1/120 s steps; rendering interpolates between the last two steps.
 */
export class World {
	readonly actors: Actor[] = [];
	readonly arrows: Arrow[] = [];
	readonly pickups: Pickup[] = [];
	readonly switches: Switch[] = [];
	readonly doors: Door[] = [];
	readonly platforms: Platform[];
	readonly input: Input;

	player: PlayerActor | null = null;
	isFinished = false;

	private accumulator = 0;
	private readonly context: ActorContext;

	constructor(
		private readonly app: Application,
		private readonly options: WorldOptions
	) {
		this.platforms = options.platforms;
		this.input = options.input;

		this.context = {
			input: options.input,
			platforms: options.platforms,
			left: 0,
			right: options.levelWidth,
			player: null,
			onJump: (player) => options.onJump?.(player),
			onShoot: (player, power) => {
				options.onShoot?.(player, power);
				this.spawnArrow(player, power);
			},
		};

		app.ticker.add(this.update);
	}

	addActor(actor: Actor): void {
		this.actors.push(actor);
	}

	removeActor(actor: Actor): void {
		const index = this.actors.indexOf(actor);
		if (index >= 0) this.actors.splice(index, 1);
	}

	setPlayer(player: PlayerActor): void {
		this.player = player;
		this.context.player = player;
		this.addActor(player);
	}

	addPickup(box: Box, kind: PickupKind): void {
		this.pickups.push({ box, kind, collected: false });
	}

	addSwitch(target: Switch): void {
		this.switches.push(target);
	}

	addDoor(door: Door): void {
		this.doors.push(door);
	}

	destroy(): void {
		this.app.ticker.remove(this.update);
	}

	private spawnArrow(player: PlayerActor, power: number): void {
		const originY = player.y - player.height * 0.62;
		const arrow = new Arrow({
			x: player.x + player.facing * (player.width / 2 + 10),
			y: originY,
			direction: player.facing,
			power,
		});
		this.arrows.push(arrow);
	}

	private readonly update = (ticker: Ticker): void => {
		const delta = Math.min(
			ticker.deltaMS / 1000,
			Physics.MAX_FRAME_DELTA
		);
		this.accumulator += delta;

		while (this.accumulator >= Physics.FIXED_STEP) {
			this.step(Physics.FIXED_STEP);
			this.accumulator -= Physics.FIXED_STEP;
		}

		const alpha = this.accumulator / Physics.FIXED_STEP;
		for (const actor of this.actors) actor.render(alpha);
		for (const arrow of this.arrows) arrow.render(alpha);
	};

	private step(delta: number): void {
		this.stepPlatforms(delta);

		for (const actor of this.actors) {
			if (actor.defeated) continue;
			actor.step(delta, this.context);
		}

		this.stepArrows(delta);
		this.resolveDoors();
		this.resolveContacts();
		this.resolvePickups();
		this.checkFalling();
	}

	private stepPlatforms(delta: number): void {
		for (const platform of this.platforms) {
			const motion = platform.motion;
			if (!motion) continue;

			const axis = motion.axis;
			const position = platform[axis];
			// Travelling forward means right on x and up on y.
			const sign = axis === "x" ? 1 : -1;
			const start = motion.origin;
			const end = start + sign * motion.range;
			let direction = motion.direction;
			let next = position + sign * direction * motion.speed * delta;

			if (sign > 0 ? next >= end : next <= end) {
				next = end;
				direction = -1;
			} else if (sign > 0 ? next <= start : next >= start) {
				next = start;
				direction = 1;
			}

			motion.direction = direction;
			platform[axis] = next;
			platform.velocityX = axis === "x" ? (next - position) / delta : 0;
			platform.velocityY = axis === "y" ? (next - position) / delta : 0;
		}
	}

	private stepArrows(delta: number): void {
		for (const arrow of this.arrows) {
			arrow.step(delta, this.options.groundY);

			if (arrow.stuck || arrow.dead) continue;

			for (const actor of this.actors) {
				if (!(actor instanceof EnemyActor) || actor.defeated) continue;
				if (!boxesOverlap(this.arrowBox(arrow), actorBox(actor))) continue;

				arrow.dead = true;
				if (actor.takeHit()) {
					actor.defeated = true;
					this.options.onEnemyDefeated?.(actor);
				}
				break;
			}

			if (arrow.dead) continue;

			for (const target of this.switches) {
				if (target.active) continue;
				if (!boxesOverlap(this.arrowBox(arrow), target.box)) continue;

				arrow.dead = true;
				target.active = true;
				this.options.onSwitchActivated?.(target);
				break;
			}
		}
	}

	private arrowBox(arrow: Arrow): Box {
		return { x: arrow.x - 14, y: arrow.y - 6, width: 28, height: 12 };
	}

	private resolveDoors(): void {
		const player = this.player;
		if (!player) return;

		for (const door of this.doors) {
			if (door.open) continue;
			if (!boxesOverlap(actorBox(player), door.box)) continue;

			const playerCenter = player.x;
			const doorCenter = door.box.x + door.box.width / 2;

			if (playerCenter < doorCenter) {
				player.x = door.box.x - player.width / 2;
			} else {
				player.x = door.box.x + door.box.width + player.width / 2;
			}
			player.velocityX = 0;
		}
	}

	private resolveContacts(): void {
		const player = this.player;
		if (!player || player.defeated) return;

		for (const actor of this.actors) {
			if (!(actor instanceof EnemyActor) || actor.defeated) continue;
			if (!boxesOverlap(actorBox(player), actorBox(actor))) continue;

			const playerFeet = player.y;
			const enemyTop = actor.y - actor.height;

			if (
				player.velocityY > 0 &&
				playerFeet <= enemyTop + 14
			) {
				actor.defeated = true;
				this.options.onEnemyDefeated?.(actor);
			} else {
				this.options.onPlayerHit?.(actor);
			}
			break;
		}
	}

	private resolvePickups(): void {
		const player = this.player;
		if (!player) return;

		const box = actorBox(player);

		for (const pickup of this.pickups) {
			if (pickup.collected) continue;
			if (!boxesOverlap(box, pickup.box)) continue;
			pickup.collected = true;
			this.options.onPickup?.(pickup);
		}

		for (const target of this.switches) {
			if (target.active) continue;
			if (!boxesOverlap(box, target.box)) continue;
			target.active = true;
			this.options.onSwitchActivated?.(target);
		}
	}

	private checkFalling(): void {
		const player = this.player;
		if (!player || player.defeated) return;
		if (player.y > this.options.killLine) {
			this.options.onFell?.(player);
		}
	}
}

/** Builds a solid box for a ground segment or a floating platform. */
export function groundPlatform(
	x: number,
	y: number,
	width: number,
	height = 64
): Platform {
	return { x, y, width, height };
}

export function floatingPlatform(
	x: number,
	y: number,
	width: number
): Platform {
	return { x, y, width, height: 18, oneWay: true };
}
