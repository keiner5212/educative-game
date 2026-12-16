/*
   Central asset registry.
   Every file the game loads is imported here so a missing asset fails at
   build time instead of at runtime.
*/

// Player -------------------------------------------------------------------
import playerIdle1 from "../../assets/sprites/player/idle-1.png";
import playerIdle2 from "../../assets/sprites/player/idle-2.png";
import playerWalk1 from "../../assets/sprites/player/walk-1.png";
import playerWalk2 from "../../assets/sprites/player/walk-2.png";
import playerWalk3 from "../../assets/sprites/player/walk-3.png";
import playerJump from "../../assets/sprites/player/jump.png";
import playerFall from "../../assets/sprites/player/fall.png";

// The jacket of the hero, cut out of the body so the shop can repaint it.
import playerShirtIdle1 from "../../assets/sprites/player/shirt/idle-1.png";
import playerShirtIdle2 from "../../assets/sprites/player/shirt/idle-2.png";
import playerShirtWalk1 from "../../assets/sprites/player/shirt/walk-1.png";
import playerShirtWalk2 from "../../assets/sprites/player/shirt/walk-2.png";
import playerShirtWalk3 from "../../assets/sprites/player/shirt/walk-3.png";
import playerShirtJump from "../../assets/sprites/player/shirt/jump.png";
import playerShirtFall from "../../assets/sprites/player/shirt/fall.png";

// Enemies ------------------------------------------------------------------
import slimeIdle1 from "../../assets/sprites/enemies/slime-idle-1.png";
import slimeIdle2 from "../../assets/sprites/enemies/slime-idle-2.png";
import slimeWalk1 from "../../assets/sprites/enemies/slime-walk-1.png";
import slimeWalk2 from "../../assets/sprites/enemies/slime-walk-2.png";
import slimeJump from "../../assets/sprites/enemies/slime-jump.png";
import slimeFall from "../../assets/sprites/enemies/slime-fall.png";
import eye1 from "../../assets/sprites/enemies/eye-1.png";
import eye2 from "../../assets/sprites/enemies/eye-2.png";
import eye3 from "../../assets/sprites/enemies/eye-3.png";
import eye4 from "../../assets/sprites/enemies/eye-4.png";
import eye5 from "../../assets/sprites/enemies/eye-5.png";
import eye6 from "../../assets/sprites/enemies/eye-6.png";
import alien1A from "../../assets/sprites/enemies/alien-1-a.png";
import alien1B from "../../assets/sprites/enemies/alien-1-b.png";
import alien1C from "../../assets/sprites/enemies/alien-1-c.png";
import alien1D from "../../assets/sprites/enemies/alien-1-d.png";
import alien1E from "../../assets/sprites/enemies/alien-1-e.png";
import alien2A from "../../assets/sprites/enemies/alien-2-a.png";
import alien2B from "../../assets/sprites/enemies/alien-2-b.png";
import alien2C from "../../assets/sprites/enemies/alien-2-c.png";
import alien2D from "../../assets/sprites/enemies/alien-2-d.png";
import alien2E from "../../assets/sprites/enemies/alien-2-e.png";
import alien3A from "../../assets/sprites/enemies/alien-3-a.png";
import alien3B from "../../assets/sprites/enemies/alien-3-b.png";
import alien3C from "../../assets/sprites/enemies/alien-3-c.png";
import alien3D from "../../assets/sprites/enemies/alien-3-d.png";
import alien3E from "../../assets/sprites/enemies/alien-3-e.png";
import alien4A from "../../assets/sprites/enemies/alien-4-a.png";
import alien4B from "../../assets/sprites/enemies/alien-4-b.png";
import alien4C from "../../assets/sprites/enemies/alien-4-c.png";
import alien4D from "../../assets/sprites/enemies/alien-4-d.png";
import alien4E from "../../assets/sprites/enemies/alien-4-e.png";

// The count, the boss of the last rooms --------------------------------------
import conde1 from "../../assets/sprites/npcs/conde-1.png";
import conde2 from "../../assets/sprites/npcs/conde-2.png";
import conde3 from "../../assets/sprites/npcs/conde-3.png";
import conde4 from "../../assets/sprites/npcs/conde-4.png";
import conde5 from "../../assets/sprites/npcs/conde-5.png";

// Angela, the one the count stole the memories from --------------------------
import angela1 from "../../assets/sprites/npcs/angela-1.png";
import angela2 from "../../assets/sprites/npcs/angela-2.png";
import angela3 from "../../assets/sprites/npcs/angela-3.png";
import angela4 from "../../assets/sprites/npcs/angela-4.png";
import angela5 from "../../assets/sprites/npcs/angela-5.png";
import angela6 from "../../assets/sprites/npcs/angela-6.png";

// Items --------------------------------------------------------------------
import coin1 from "../../assets/sprites/items/coin-1.png";
import coin2 from "../../assets/sprites/items/coin-2.png";
import gem from "../../assets/sprites/items/gem.png";
import door from "../../assets/sprites/items/door.png";
import switchOff from "../../assets/sprites/items/switch-off.png";
import switchOn from "../../assets/sprites/items/switch-on.png";
import heartFull from "../../assets/sprites/items/heart-full.png";
import heartEmpty from "../../assets/sprites/items/heart-empty.png";
import star from "../../assets/sprites/items/star.png";
import diamond from "../../assets/sprites/items/diamond.png";

// World --------------------------------------------------------------------
import groundTile from "../../assets/world/tiles/ground.png";
import subgroundTile from "../../assets/world/tiles/subground.png";
import waterTile from "../../assets/world/tiles/water.png";
import waterDeepTile from "../../assets/world/tiles/water-deep.png";
import platformTile from "../../assets/world/tiles/platform.png";
import background1 from "../../assets/world/backgrounds/background-1.png";
import background2 from "../../assets/world/backgrounds/background-2.png";
import background3 from "../../assets/world/backgrounds/background-3.png";

// Scenes -------------------------------------------------------------------
import portraitConde from "../../assets/scenes/portrait-conde.png";

// Audio --------------------------------------------------------------------
import music from "../../assets/audio/music.mp3";
import jumpSound from "../../assets/audio/jump.mp3";
import playerDeathSound from "../../assets/audio/player-death.mp3";
import enemyDeathSound from "../../assets/audio/enemy-death.mp3";

export const playerFrames = {
	idle: [playerIdle1, playerIdle2],
	walk: [playerWalk1, playerWalk2, playerWalk3],
	jump: [playerJump],
	fall: [playerFall],
};

export const playerShirtFrames = {
	idle: [playerShirtIdle1, playerShirtIdle2],
	walk: [playerShirtWalk1, playerShirtWalk2, playerShirtWalk3],
	jump: [playerShirtJump],
	fall: [playerShirtFall],
};

export const angelaFrames = {
	idle: [angela1, angela2],
	walk: [angela3, angela4],
	jump: [angela5],
	fall: [angela6],
};

export const enemyFrames = {
	slime: {
		idle: [slimeIdle1, slimeIdle2],
		run: [slimeWalk1, slimeWalk2],
		jump: [slimeJump],
		fall: [slimeFall],
	},
	eye: {
		idle: [eye1, eye2, eye3, eye4, eye5, eye6],
		run: [eye1, eye2, eye3, eye4, eye5, eye6],
		jump: [eye1],
		fall: [eye1],
	},
	conde: {
		idle: [conde1, conde2, conde3],
		run: [conde1, conde2, conde3],
		jump: [conde4],
		fall: [conde5],
	},
	aliens: [
		{
			idle: [alien1A, alien1B, alien1C],
			run: [alien1A, alien1B, alien1C],
			jump: [alien1D],
			fall: [alien1E],
		},
		{
			idle: [alien2A, alien2B, alien2C],
			run: [alien2A, alien2B, alien2C],
			jump: [alien2D],
			fall: [alien2E],
		},
		{
			idle: [alien3A, alien3B, alien3C],
			run: [alien3A, alien3B, alien3C],
			jump: [alien3D],
			fall: [alien3E],
		},
		{
			idle: [alien4A, alien4B, alien4C],
			run: [alien4A, alien4B, alien4C],
			jump: [alien4D],
			fall: [alien4E],
		},
	],
};

export const itemFrames = {
	coin: [coin1, coin2],
	gem,
	door,
	switchOff,
	switchOn,
	heartFull,
	heartEmpty,
	star,
	diamond,
};

export const worldTiles = {
	ground: groundTile,
	subground: subgroundTile,
	water: waterTile,
	waterDeep: waterDeepTile,
	platform: platformTile,
};

export const backgrounds = [background1, background2, background3];

export const sceneFrames = {
	conde: portraitConde,
};

export const audio = {
	music,
	jump: jumpSound,
	playerDeath: playerDeathSound,
	enemyDeath: enemyDeathSound,
};

export const everyAsset: string[] = [
	...new Set([
		...Object.values(playerFrames).flat(),
		...Object.values(playerShirtFrames).flat(),
		...Object.values(angelaFrames).flat(),
		...Object.values(enemyFrames)
			.flatMap((group) =>
				Array.isArray(group)
					? group.flatMap((alien) => Object.values(alien).flat())
					: Object.values(group).flat()
			),
		...Object.values(itemFrames).flat(),
		...Object.values(worldTiles),
		...backgrounds,
		...Object.values(sceneFrames).flat(),
	]),
];
