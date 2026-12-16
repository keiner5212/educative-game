import { Sprite } from "pixi.js";
import { AnimationClip, AnimationPlayer } from "./animation";
import { Input, JUMP_KEYS, SHOOT_KEYS } from "./input";
import { Physics } from "./tuning";
import { approach } from "./utils";

export interface PlatformMotion {
	readonly axis: "x" | "y";
	readonly origin: number;
	readonly range: number;
	readonly speed: number;
	direction: 1 | -1;
}

export interface Platform {
	x: number;
	y: number;
	readonly width: number;
	readonly height: number;
	readonly oneWay?: boolean;
	/** Set by the world on every step for the platforms that move. */
	velocityX?: number;
	velocityY?: number;
	motion?: PlatformMotion;
}

export interface ActorContext {
	readonly input: Input;
	readonly platforms: readonly Platform[];
	readonly left: number;
	readonly right: number;
	player: PlayerActor | null;
	readonly onJump: (player: PlayerActor) => void;
	readonly onShoot: (player: PlayerActor, power: number) => void;
}

export type ActorState = "idle" | "run" | "jump" | "fall";
export type ActorClips = Partial<Record<ActorState, AnimationClip>>;

export interface ActorOptions {
	width: number;
	height: number;
	feet: number;
}

const EMPTY_CLIP: AnimationClip = { frames: [], framesPerSecond: 1, loop: true };

export abstract class Actor {
	readonly sprite: Sprite;
	readonly clips: ActorClips;
	readonly width: number;
	readonly height: number;

	x: number;
	y: number;
	velocityX = 0;
	velocityY = 0;
	grounded = false;
	facing: 1 | -1 = 1;
	state: ActorState = "idle";
	frozen = false;
	defeated = false;

	protected coyoteTime = 0;
	protected jumpBufferTime = 0;

	private ground: Platform | null = null;
	private previousX: number;
	private previousY: number;
	private readonly baseScale: number;
	private readonly player = new AnimationPlayer(EMPTY_CLIP);

	constructor(
		sprite: Sprite,
		clips: ActorClips,
		options: ActorOptions,
		x: number,
		y: number
	) {
		this.sprite = sprite;
		this.clips = clips;
		this.width = options.width;
		this.height = options.height;
		this.x = x;
		this.y = y;
		this.previousX = x;
		this.previousY = y;

		sprite.anchor.set(0.5, options.feet);
		sprite.x = x;
		sprite.y = y;
		this.baseScale = Math.abs(sprite.scale.x);
	}

	abstract control(delta: number, context: ActorContext): void;

	step(delta: number, context: ActorContext): void {
		this.previousX = this.x;
		this.previousY = this.y;

		if (this.frozen) {
			this.animate(delta);
			return;
		}

		if (this.grounded && this.ground?.velocityX) {
			this.x += this.ground.velocityX * delta;
		}

		this.control(delta, context);
		this.velocityY = Math.min(
			this.velocityY + Physics.GRAVITY * delta,
			Physics.MAX_FALL_SPEED
		);
		this.x += this.velocityX * delta;
		this.y += this.velocityY * delta;

		this.clampTo(context);
		this.resolveGround(context);
		this.updateState();
		this.animate(delta);
	}

	render(alpha: number): void {
		this.sprite.x = this.previousX + (this.x - this.previousX) * alpha;
		this.sprite.y = this.previousY + (this.y - this.previousY) * alpha;
		this.sprite.scale.x = this.baseScale * this.facing;
	}

	teleport(x: number, y: number): void {
		this.x = x;
		this.y = y;
		this.previousX = x;
		this.previousY = y;
		this.velocityX = 0;
		this.velocityY = 0;
	}

	protected applyHorizontalIntent(
		direction: number,
		maxSpeed: number,
		acceleration: number,
		delta: number
	): void {
		this.velocityX = approach(
			this.velocityX,
			direction * maxSpeed,
			acceleration * delta
		);
	}

	protected overlapsHorizontally(platform: Platform): boolean {
		return (
			this.x + this.width / 2 > platform.x &&
			this.x - this.width / 2 < platform.x + platform.width
		);
	}

	private clampTo(context: ActorContext): void {
		const half = this.width / 2;
		if (this.x - half < context.left) {
			this.x = context.left + half;
			this.velocityX = 0;
		} else if (this.x + half > context.right) {
			this.x = context.right - half;
			this.velocityX = 0;
		}
	}

	private resolveGround(context: ActorContext): void {
		this.grounded = false;
		const riding = this.ground;
		this.ground = null;

		for (const platform of context.platforms) {
			if (!this.overlapsHorizontally(platform)) continue;

			const landed = this.previousY <= platform.y + 0.5 && this.y >= platform.y;
			const carried = platform === riding && this.velocityY >= 0;
			if (!landed && !carried) continue;

			this.y = platform.y;
			this.velocityY = 0;
			this.grounded = true;
			this.ground = platform;
			return;
		}
	}

	private updateState(): void {
		if (!this.grounded) {
			this.state = this.velocityY < 0 ? "jump" : "fall";
		} else if (Math.abs(this.velocityX) > 8) {
			this.state = "run";
		} else {
			this.state = "idle";
		}
	}

	private animate(delta: number): void {
		const clip = this.clips[this.state] ?? this.clips.idle;
		if (!clip) return;
		this.player.setClip(clip);
		this.player.update(delta, this.sprite);
	}
}

export class PlayerActor extends Actor {
	hasBow = false;
	isCharging = false;
	charge = 0;

	private cooldown = 0;
	private rising = false;

	control(delta: number, context: ActorContext): void {
		const axis = context.input.horizontalAxis;

		if (axis !== 0) {
			const acceleration = this.grounded
				? Physics.RUN_ACCELERATION
				: Physics.AIR_ACCELERATION;
			this.applyHorizontalIntent(
				axis,
				Physics.PLAYER_MAX_SPEED,
				acceleration,
				delta
			);
			this.facing = axis > 0 ? 1 : -1;
		} else {
			const friction = this.grounded
				? Physics.GROUND_FRICTION
				: Physics.AIR_FRICTION;
			this.velocityX = approach(this.velocityX, 0, friction * delta);
		}

		// The edges are read every frame, so a key released while standing
		// never stays in the queue and cuts the next jump.
		const pressed = context.input.consumePressed(JUMP_KEYS);
		const released = context.input.consumeReleased(JUMP_KEYS);

		if (pressed) this.jumpBufferTime = Physics.JUMP_BUFFER_TIME;
		this.jumpBufferTime = Math.max(0, this.jumpBufferTime - delta);
		this.coyoteTime = this.grounded
			? Physics.COYOTE_TIME
			: Math.max(0, this.coyoteTime - delta);

		if (this.jumpBufferTime > 0 && this.coyoteTime > 0) {
			this.velocityY = -Physics.JUMP_SPEED;
			this.grounded = false;
			this.coyoteTime = 0;
			this.jumpBufferTime = 0;
			this.rising = true;
			context.onJump(this);
		} else if (this.rising && released && this.velocityY < -Physics.JUMP_CUT_SPEED) {
			// The key was let go while going up: the jump keeps a short hop.
			this.velocityY = -Physics.JUMP_CUT_SPEED;
			this.rising = false;
		}

		if (this.velocityY >= 0) this.rising = false;

		this.updateBow(delta, context);
	}

	private updateBow(delta: number, context: ActorContext): void {
		this.cooldown = Math.max(0, this.cooldown - delta);
		if (!this.hasBow) return;

		if (context.input.consumePressed(SHOOT_KEYS)) {
			this.isCharging = true;
			this.charge = Physics.ARROW_MIN_POWER;
		}

		if (!this.isCharging) return;

		this.charge = Math.min(1, this.charge + delta / Physics.ARROW_CHARGE_TIME);

		if (context.input.consumeReleased(SHOOT_KEYS)) {
			context.onShoot(this, this.charge);
			this.isCharging = false;
			this.charge = 0;
			this.cooldown = Physics.ARROW_COOLDOWN;
		}
	}
}

export interface EnemyBehavior {
	chases: boolean;
	from: number;
	to: number;
	jumpChance: number;
	jumpInterval: number;
	maxSpeed: number;
}

export class EnemyActor extends Actor {
	readonly health: number;
	protected damageTaken = 0;

	private direction: 1 | -1 = -1;
	private jumpCooldown = 0;

	constructor(
		sprite: Sprite,
		clips: ActorClips,
		options: ActorOptions,
		x: number,
		y: number,
		private readonly behavior: EnemyBehavior,
		health = 1
	) {
		super(sprite, clips, options, x, y);
		this.health = health;
	}

	get isDead(): boolean {
		return this.damageTaken >= this.health;
	}

	control(delta: number, context: ActorContext): void {
		if (this.behavior.chases && context.player) {
			this.direction = context.player.x >= this.x ? 1 : -1;
		} else if (this.x <= this.behavior.from) {
			this.direction = 1;
		} else if (this.x >= this.behavior.to) {
			this.direction = -1;
		}

		this.applyHorizontalIntent(
			this.direction,
			this.behavior.maxSpeed,
			Physics.RUN_ACCELERATION,
			delta
		);
		this.facing = this.direction;

		this.jumpCooldown -= delta;
		if (this.jumpCooldown <= 0) {
			this.jumpCooldown = this.behavior.jumpInterval;
			if (
				this.behavior.jumpChance > 0 &&
				this.grounded &&
				Math.random() < this.behavior.jumpChance
			) {
				this.velocityY = -Physics.JUMP_SPEED * 0.55;
				this.grounded = false;
			}
		}
	}

	takeHit(): boolean {
		this.damageTaken += 1;
		return this.isDead;
	}
}

/** The Count: three hits, charges when the player lines up. */
export class BossActor extends EnemyActor {
	private chargeTimer = 0;
	private charging = false;

	control(delta: number, context: ActorContext): void {
		const player = context.player;
		if (!player) return;

		this.facing = player.x >= this.x ? 1 : -1;

		if (this.charging) {
			this.applyHorizontalIntent(
				this.facing,
				Physics.PLAYER_MAX_SPEED * 1.25,
				Physics.RUN_ACCELERATION * 2,
				delta
			);
			this.chargeTimer -= delta;
			if (this.chargeTimer <= 0) this.charging = false;
			return;
		}

		this.velocityX = approach(this.velocityX, 0, Physics.GROUND_FRICTION * delta);

		this.chargeTimer -= delta;
		if (this.chargeTimer <= 0) {
			this.chargeTimer = 2.6;
			this.charging = true;
			this.chargeTimer = 0.55;
		}
	}
}
