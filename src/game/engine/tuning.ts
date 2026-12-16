/**
 * Feel and layout tuning.
 * Distances are pixels, speeds are pixels per second, times are seconds.
 *
 * The jump is the spine of the level design, so its numbers are written down
 * here and the levels are built from them:
 *
 *   reach      = JUMP_SPEED^2 / (2 * GRAVITY)  -> 125 px of height
 *   air time   = 2 * JUMP_SPEED / GRAVITY      -> 0.67 s in the air
 *   distance   = PLAYER_MAX_SPEED * air time  -> 202 px in the air
 *
 * Every platform step of the levels is 80 px, every pit is at most 170 px
 * wide and every enemy is shorter than the reach, so a jump always lands.
 */

export const Physics = {
	GRAVITY: 2200,
	MAX_FALL_SPEED: 1000,
	RUN_ACCELERATION: 2600,
	AIR_ACCELERATION: 1800,
	GROUND_FRICTION: 3200,
	AIR_FRICTION: 900,
	PLAYER_MAX_SPEED: 300,
	ENEMY_MAX_SPEED: 95,
	JUMP_SPEED: 740,
	/** Upward speed kept when the jump key is released early. */
	JUMP_CUT_SPEED: 480,
	COYOTE_TIME: 0.1,
	JUMP_BUFFER_TIME: 0.12,
	FIXED_STEP: 1 / 120,
	MAX_FRAME_DELTA: 0.25,

	ARROW_SPEED: 1000,
	/** Launch angle of the arrow, in radians. */
	ARROW_ANGLE: Math.PI / 6,
	ARROW_GRAVITY: 900,
	ARROW_CHARGE_TIME: 0.85,
	ARROW_MIN_POWER: 0.2,
	ARROW_COOLDOWN: 0.28,
	ARROW_LIFETIME: 3,
} as const;

/** Highest point of a full jump, in pixels. */
export const JUMP_REACH =
	(Physics.JUMP_SPEED * Physics.JUMP_SPEED) / (2 * Physics.GRAVITY);

/** Longest gap a running jump clears, in pixels. */
export const JUMP_DISTANCE =
	Physics.PLAYER_MAX_SPEED * ((2 * Physics.JUMP_SPEED) / Physics.GRAVITY);

export const Gameplay = {
	INITIAL_LIVES: 4,
	MAX_LIVES_BONUS: 3,
	PLAYER_WIDTH: 44,
	SPRITE_SCALE: 2,
	COIN_SIZE: 26,
	GEM_SIZE: 40,
	STAR_SIZE: 36,
	DIAMOND_SIZE: 30,
	STARS_PER_LEVEL: 3,
	STARS_TO_UNLOCK: 2,
} as const;

export const Layout = {
	TILE_SCALE: 2,
	GROUND_TILE_HEIGHT: 28,
	SUBGROUND_TILE_HEIGHT: 36,
	GROUND_SURFACE_OFFSET: 46,
	DOOR_WIDTH: 52,
	DOOR_HEIGHT: 130,
} as const;

export const Animation = {
	IDLE_FPS: 4,
	RUN_FPS: 11,
	COIN_FPS: 6,
	SCENE_FPS: 6,
} as const;

export const Camera = {
	LOOKAHEAD: 0.42,
	SMOOTHING: 8,
	PARALLAX: 0.35,
} as const;
