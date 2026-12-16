import { Application, Sprite, Ticker, Texture } from "pixi.js";
import { Assets } from "pixi.js";
import {
	BossActor,
	EnemyActor,
	EnemyBehavior,
	PlayerActor,
} from "../engine/actor";
import { createClip } from "../engine/animation";
import {
	backgrounds,
	enemyFrames,
	itemFrames,
	playerFrames,
	playerShirtFrames,
} from "../engine/assets";
import { Camera } from "../engine/camera";
import { Input } from "../engine/input";
import {
	buildLevelScene,
	createExitSprite,
	LevelScene,
	readView,
	View,
} from "../engine/scene";
import { enemyClips, spriteMetrics } from "../engine/sprites";
import { Animation, Gameplay, Layout, Physics } from "../engine/tuning";
import { actorBox, boxesOverlap, Box, wait } from "../engine/utils";
import { Pickup, PickupKind, Switch, World } from "../engine/world";
import { levelStories, surfaceHeight } from "../content/levels";
import { outfitOf } from "../content/outfits";
import type { LevelDefinition } from "../content/levels";
import { randomRiddle, type Riddle } from "../content/riddles";
import { playSound } from "../audio";
import { story } from "../../ui/dialog";
import { askRiddle } from "../../ui/riddle";
import { Hud } from "../../ui/hud";
import { el, uiRoot } from "../../ui/dom";
import { showModal } from "../../ui/modal";
import { writeSave, type SaveData } from "../save";

export type RunStatus = "won" | "retry" | "quit";

export interface LevelRun {
	status: RunStatus;
	stars: number;
	diamonds: number;
	coins: number;
}

const PLAYER_SPAWN_X = 140;
const SPRITE_SIZE = 96;
const BOSS_SIZE = 112;

interface PickupView {
	sprite: Sprite;
	box: Box;
	taken: boolean;
}

export class LevelRunner {
	private readonly view: View;
	private readonly scene: LevelScene;
	private readonly hud: Hud;
	private readonly world: World;
	private readonly camera = new Camera();
	private readonly input = new Input();
	private readonly player: PlayerActor;
	private readonly pickupViews: PickupView[] = [];
	private readonly coinSprites: Sprite[] = [];
	private readonly targetSprites = new Map<string, Sprite>();
	private readonly doorSprites = new Map<string, Sprite>();
	private readonly exitBox: Box;

	private readonly maxLives: number;
	private lives: number;
	private stars = 0;
	private diamonds = 0;
	private coins = 0;

	private finished = false;
	private resolveRun: (run: LevelRun) => void = () => undefined;
	private usedRiddles: Riddle[] = [];
	private respawning = false;
	private coinClock = 0;

	constructor(
		private readonly app: Application,
		private readonly level: LevelDefinition,
		private readonly save: SaveData
	) {
		this.maxLives = Gameplay.INITIAL_LIVES + save.livesBonus;
		this.lives = this.maxLives;
		this.view = readView();
		this.scene = buildLevelScene(app, level, this.view);

		this.hud = new Hud();
		this.hud.setLevel(level.name, level.subtitle);
		this.hud.setLives(this.lives, this.maxLives);
		this.hud.setCoins(0);
		this.hud.setStars(0, Gameplay.STARS_PER_LEVEL);
		this.hud.setDiamonds(0);
		this.hud.setHint(level.hint);

		this.world = new World(app, {
			app,
			input: this.input,
			platforms: this.scene.platforms,
			levelWidth: level.width,
			groundY: this.view.groundY,
			killLine: this.view.height + 90,
			spawnX: PLAYER_SPAWN_X,
			onJump: () => playSound("jump"),
			onPickup: (pickup) => this.collect(pickup),
			onSwitchActivated: (target) => this.openDoor(target),
			onPlayerHit: (enemy) => void this.handlePlayerHit(enemy),
			onFell: () => void this.handleFalling(),
			onEnemyDefeated: (enemy) => this.defeatEnemy(enemy),
		});

		this.player = this.createPlayer();
		this.world.setPlayer(this.player);
		this.scene.world.addChild(this.player.sprite);

		this.createPickups();
		this.createTargets();
		this.createDoors();
		this.createEnemies();
		this.exitBox = this.createExit();

		app.ticker.add(this.tick);

		if (import.meta.env.DEV) {
			(window as unknown as { __level?: unknown }).__level = this;
		}
	}

	async run(): Promise<LevelRun> {
		this.player.frozen = true;
		await this.showLevelCard();
		this.player.frozen = false;
		const run = await new Promise<LevelRun>((resolve) => {
			this.resolveRun = resolve;
		});
		this.dispose();
		return run;
	}

	// ---------------------------------------------------------------- setup

	private createPlayer(): PlayerActor {
		const metrics = spriteMetrics("player/idle-1");
		const sprite = new Sprite(Assets.get<Texture>(playerFrames.idle[0]));
		sprite.scale.set(Gameplay.SPRITE_SCALE);

		const costume = new Sprite(Assets.get<Texture>(playerShirtFrames.idle[0]));
		costume.tint = outfitOf(this.save.outfit).color;

		const player = new PlayerActor(
			sprite,
			{
				idle: createClip(playerFrames.idle, Animation.IDLE_FPS, true, playerShirtFrames.idle),
				run: createClip(playerFrames.walk, Animation.RUN_FPS, true, playerShirtFrames.walk),
				jump: createClip(playerFrames.jump, 1, false, playerShirtFrames.jump),
				fall: createClip(playerFrames.fall, 1, false, playerShirtFrames.fall),
			},
			{
				width: Gameplay.PLAYER_WIDTH,
				height: Math.round((metrics.artHeight / metrics.height) * SPRITE_SIZE),
				feet: metrics.feet,
			},
			PLAYER_SPAWN_X,
			this.view.groundY,
			costume
		);
		return player;
	}

	private createPickups(): void {
		const add = (kind: PickupKind, list: Array<{ x: number; dy: number }>, size: number, texture: Texture) => {
			for (const entry of list) {
				const x = entry.x;
				const y = this.view.groundY - entry.dy;

				const sprite = new Sprite(texture);
				sprite.anchor.set(0.5, 0.5);
				sprite.width = size;
				sprite.height = size;
				sprite.x = x;
				sprite.y = y;
				this.scene.world.addChild(sprite);

				const box: Box = {
					x: x - size / 2,
					y: y - size / 2,
					width: size,
					height: size,
				};

				this.pickupViews.push({ sprite, box, taken: false });
				this.world.addPickup(box, kind);
				if (kind === "coin") this.coinSprites.push(sprite);
			}
		};

		add("coin", this.level.coins ?? [], Gameplay.COIN_SIZE, Assets.get<Texture>(itemFrames.coin[0]));
		add("star", this.level.stars, Gameplay.STAR_SIZE, Assets.get<Texture>(itemFrames.star));
		add(
			"diamond",
			this.level.diamonds ?? [],
			Gameplay.DIAMOND_SIZE,
			Assets.get<Texture>(itemFrames.diamond)
		);
	}

	private createTargets(): void {
		const art = spriteMetrics("items/switch-off");
		const size = 56;

		for (const target of this.level.targets ?? []) {
			const x = target.x;
			const base = this.view.groundY - surfaceHeight(this.level, x);

			const sprite = new Sprite(Assets.get<Texture>(itemFrames.switchOff));
			sprite.anchor.set(0.5, art.feet);
			sprite.width = size;
			sprite.height = size;
			sprite.x = x;
			sprite.y = base;
			this.scene.world.addChild(sprite);
			this.targetSprites.set(target.id, sprite);

			const artWidth = (art.artWidth / art.width) * size;
			const artHeight = (art.artHeight / art.height) * size;
			this.world.addSwitch({
				id: target.id,
				box: {
					x: x - artWidth / 2,
					y: base - artHeight,
					width: artWidth,
					height: artHeight - 6,
				},
				active: false,
			});
		}
	}

	private createDoors(): void {
		for (const door of this.level.doors ?? []) {
			const x = door.x;
			const height = Layout.DOOR_HEIGHT;

			const sprite = new Sprite(Assets.get<Texture>(itemFrames.door));
			sprite.anchor.set(0.5, 1);
			sprite.width = Layout.DOOR_WIDTH;
			sprite.height = height;
			sprite.x = x;
			sprite.y = this.view.groundY;
			this.scene.world.addChild(sprite);
			this.doorSprites.set(door.id, sprite);

			this.world.addDoor({
				id: door.id,
				box: {
					x: x - Layout.DOOR_WIDTH / 2,
					y: this.view.groundY - height,
					width: Layout.DOOR_WIDTH,
					height,
				},
				opensWith: door.id,
				open: false,
			});
		}
	}

	private createEnemies(): void {
		for (const enemy of this.level.enemies ?? []) {
			this.spawnEnemy(
				enemy.kind,
				enemy.variant ?? 0,
				enemy.x,
				{
					chases: false,
					from: enemy.from,
					to: enemy.to,
					jumpChance: enemy.kind === "slime" ? 0.4 : 0,
					jumpInterval: 1.4,
					maxSpeed: Physics.ENEMY_MAX_SPEED,
				},
				1
			);
		}
		if (this.level.boss) {
			const boss = this.level.boss;
			this.spawnEnemy(
				"conde",
				0,
				boss.x,
				{
					chases: false,
					from: boss.from,
					to: boss.to,
					jumpChance: 0,
					jumpInterval: 1,
					maxSpeed: Physics.ENEMY_MAX_SPEED,
				},
				3,
				true
			);
		}
	}

	private spawnEnemy(
		kind: "slime" | "eye" | "alien" | "conde",
		variant: number,
		x: number,
		behavior: EnemyBehavior,
		health: number,
		isBoss = false
	): void {
		const clips = enemyClips(kind, variant);
		const frames =
			kind === "alien" ? enemyFrames.aliens[variant % 4] : enemyFrames[kind];		const metricsName =
			kind === "slime"
				? "enemies/slime-idle-1"
				: kind === "eye"
					? "enemies/eye-1"
					: kind === "conde"
						? "npcs/conde-1"
						: `enemies/alien-${variant + 1}-a`;
		const metrics = spriteMetrics(metricsName);
		const displaySize = isBoss ? BOSS_SIZE : SPRITE_SIZE;

		// The enemy never walks over the place where the hero appears.
		const safe = this.world.safeLine;
		const patrol = {
			...behavior,
			from: Math.max(behavior.from, safe),
			to: Math.max(behavior.to, safe),
		};

		const sprite = new Sprite(Assets.get<Texture>(frames.idle[0]));
		sprite.scale.set(displaySize / metrics.width);

		const options = {
			width: Math.round((metrics.artWidth / metrics.width) * displaySize),
			height: Math.round((metrics.artHeight / metrics.height) * displaySize),
			feet: metrics.feet,
		};

		const actor = isBoss
			? new BossActor(
				sprite,
				clips,
				options,
				Math.max(x, safe),
				this.view.groundY,
				patrol,
				health
			)
			: new EnemyActor(
				sprite,
				clips,
				options,
				Math.max(x, safe),
				this.view.groundY,
				patrol,
				health
			);

		this.world.addActor(actor);
		this.scene.world.addChild(sprite);
	}

	private createExit(): Box {
		const sprite = createExitSprite(
			this.view,
			this.level.exit.x,
			this.level.exit.dy
		);
		this.scene.world.addChild(sprite);

		const size = Gameplay.GEM_SIZE;
		return {
			x: this.level.exit.x - size / 2,
			y: this.view.groundY - this.level.exit.dy - size,
			width: size,
			height: size,
		};
	}

	// --------------------------------------------------------------- events

	private collect(pickup: Pickup): void {
		const view = this.pickupViews.find((entry) => entry.box === pickup.box);
		if (!view || view.taken) return;

		view.taken = true;
		view.sprite.visible = false;

		if (pickup.kind === "coin") {
			this.coins += 1;
			this.hud.setCoins(this.coins);
		} else if (pickup.kind === "star") {
			this.stars += 1;
			this.hud.setStars(this.stars, Gameplay.STARS_PER_LEVEL);
		} else {
			this.diamonds += 1;
			this.hud.setDiamonds(this.diamonds);
		}
	}

	private openDoor(target: Switch): void {
		const sprite = this.targetSprites.get(target.id);
		if (sprite) sprite.texture = Assets.get<Texture>(itemFrames.switchOn);

		const levelTarget = this.level.targets?.find((entry) => entry.id === target.id);
		if (!levelTarget) return;

		const door = this.world.doors.find((entry) => entry.id === levelTarget.opens);
		if (!door) return;

		door.open = true;

		const doorSprite = this.doorSprites.get(door.id);
		if (doorSprite) void this.animateDoor(doorSprite);
	}

	private animateDoor(sprite: Sprite): Promise<void> {
		const startY = sprite.y;
		let elapsed = 0;

		return new Promise((resolve) => {
			const onTick = (ticker: Ticker) => {
				elapsed += ticker.deltaMS;
				const progress = Math.min(1, elapsed / 700);
				sprite.y = startY - progress * Layout.DOOR_HEIGHT;
				if (progress >= 1) {
					this.app.ticker.remove(onTick);
					resolve();
				}
			};
			this.app.ticker.add(onTick);
		});
	}

	private defeatEnemy(enemy: EnemyActor): void {
		this.world.removeActor(enemy);
		playSound("enemy-death");

		const sprite = enemy.sprite;
		const startY = sprite.y;
		let elapsed = 0;

		const onTick = (ticker: Ticker) => {
			elapsed += ticker.deltaMS;
			const progress = Math.min(1, elapsed / 320);
			sprite.y = startY + progress * 40;
			sprite.alpha = 1 - progress;
			if (progress >= 1) {
				this.app.ticker.remove(onTick);
				sprite.removeFromParent();
			}
		};
		this.app.ticker.add(onTick);
	}

	private async handlePlayerHit(enemy: EnemyActor): Promise<void> {
		if (this.player.frozen || this.finished) return;

		this.player.frozen = true;
		this.defeatEnemy(enemy);

		const riddle = randomRiddle(this.usedRiddles);
		this.usedRiddles.push(riddle);

		const outcome = await askRiddle(riddle, this.save.wildcards);
		if (outcome.usedWildcard) {
			this.save.wildcards = Math.max(0, this.save.wildcards - 1);
			writeSave(this.save);
		}

		if (outcome.correct) {
			this.player.frozen = false;
			return;
		}

		await this.loseLife();
	}

	private async handleFalling(): Promise<void> {
		if (this.respawning || this.finished) return;
		this.respawning = true;

		await wait(500);
		await this.loseLife();
		this.respawning = false;
	}

	private async loseLife(): Promise<void> {
		this.lives -= 1;
		this.hud.setLives(this.lives, this.maxLives);
		playSound("player-death");

		if (this.lives <= 0) {
			const choice = await showModal({
				title: "Fin del camino",
				body: "Las preguntas no se acaban, pero las vidas sí. ¿Volvemos a intentarlo?",
				actions: [
					{ label: "Reintentar", variant: "", value: "retry" },
					{ label: "Salir", variant: "button--danger", value: "quit" },
				],
				closable: false,
			});

			this.finish(choice === "retry" ? "retry" : "quit");
			return;
		}

		this.player.teleport(PLAYER_SPAWN_X, this.view.groundY);
		this.player.frozen = false;
	}

	private finish(status: RunStatus): void {
		if (this.finished) return;
		this.finished = true;
		this.player.frozen = true;
		this.resolveRun({
			status,
			stars: this.stars,
			diamonds: this.diamonds,
			coins: this.coins,
		});
	}

	// ----------------------------------------------------------------- loop

	private readonly tick = (ticker: Ticker): void => {
		const delta = ticker.deltaMS / 1000;

		this.camera.update(delta, this.player.x, this.level.width, this.view.width);
		this.scene.world.x = -this.camera.x;
		this.scene.backdrop.x = -this.camera.parallax;
		this.scene.sync();

		this.coinClock += delta;
		const frame = Math.floor(this.coinClock * Animation.COIN_FPS) % itemFrames.coin.length;
		const texture = Assets.get<Texture>(itemFrames.coin[frame]);
		for (const sprite of this.coinSprites) {
			if (sprite.visible && sprite.texture !== texture) sprite.texture = texture;
		}

		if (this.finished) return;
		if (boxesOverlap(actorBox(this.player), this.exitBox)) this.finish("won");
	};

	private async showLevelCard(): Promise<void> {
		const card = el("div", "level-card");
		const inner = el("div", "level-card__inner panel");
		inner.append(el("div", "level-card__eyebrow", this.level.subtitle));
		inner.append(el("h2", "level-card__title", this.level.name));
		inner.append(el("p", "level-card__text", this.level.hint));
		inner.append(
			el(
				"p",
				"level-card__goal",
				`Consigue ${Gameplay.STARS_TO_UNLOCK} de ${Gameplay.STARS_PER_LEVEL} estrellas para abrir el siguiente nivel.`
			)
		);

		const start = el("button", "button", "Comenzar");
		start.type = "button";
		inner.append(start);
		card.append(inner);
		uiRoot().append(card);

		await new Promise<void>((resolve) => {
			const begin = () => {
				window.removeEventListener("keydown", onKey, true);
				card.remove();
				resolve();
			};

			const onKey = (event: KeyboardEvent) => {
				if (event.key !== " " && event.key !== "Enter") return;
				if (event.repeat) return;
				event.preventDefault();
				event.stopPropagation();
				begin();
			};

			start.addEventListener("click", begin);
			window.addEventListener("keydown", onKey, true);
		});

		await story(levelStories[this.level.id]?.intro ?? [], this.save.hero, {
			scene: (this.level.id - 1) % backgrounds.length,
			outfit: outfitOf(this.save.outfit),
		});
	}

	dispose(): void {
		this.app.ticker.remove(this.tick);
		this.world.destroy();
		this.scene.destroy();
		this.hud.destroy();
		if (import.meta.env.DEV) {
			delete (window as unknown as { __level?: unknown }).__level;
		}
	}
}
