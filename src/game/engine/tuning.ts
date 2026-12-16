/**
 * Feel and layout tuning.
 * Distances are pixels, speeds are pixels per second, times are seconds.
 */

export const Physics = {
	GRAVITY: 1900,
	MAX_FALL_SPEED: 950,
	RUN_ACCELERATION: 2600,
	AIR_ACCELERATION: 1700,
	GROUND_FRICTION: 3200,
	AIR_FRICTION: 900,
	PLAYER_MAX_SPEED: 300,
	ENEMY_MAX_SPEED: 95,
	JUMP_SPEED: 640,
	JUMP_CUT_FACTOR: 0.45,
	COYOTE_TIME: 0.1,
	JUMP_BUFFER_TIME: 0.12,
	FIXED_STEP: 1 / 120,
	MAX_FRAME_DELTA: 0.25,

	ARROW_SPEED: 1100,
	ARROW_GRAVITY: 900,
	ARROW_CHARGE_TIME: 0.85,
	ARROW_MIN_POWER: 0.2,
	ARROW_COOLDOWN: 0.28,
	ARROW_LIFETIME: 3,
} as const;

/** Highest step a single jump can climb: v^2 / 2g. */
export const JUMP_REACH = (Physics.JUMP_SPEED * Physics.JUMP_SPEED) / (2 * Physics.GRAVITY);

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
	IDLE_FPS: 5,
	RUN_FPS: 11,
	COIN_FPS: 6,
	SCENE_FPS: 6,
} as const;

export const Camera = {
	LOOKAHEAD: 0.42,
	SMOOTHING: 8,
	PARALLAX: 0.35,
} as const;
