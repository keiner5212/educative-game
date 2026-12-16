/*
   Central asset registry.
   Every file the game loads is imported here so a missing asset fails at
   build time instead of at runtime.
*/

// Player -------------------------------------------------------------------
import playerIdle1 from "../../assets/sprites/player/idle-1.png";
import playerWalk1 from "../../assets/sprites/player/walk-1.png";
import playerWalk2 from "../../assets/sprites/player/walk-2.png";
import playerWalk3 from "../../assets/sprites/player/walk-3.png";
import playerJump from "../../assets/sprites/player/jump.png";
import playerFall from "../../assets/sprites/player/fall.png";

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
import alien1A from "../../assets/sprites/enemies/alien-1-a.png";
import alien1B from "../../assets/sprites/enemies/alien-1-b.png";
import alien1C from "../../assets/sprites/enemies/alien-1-c.png";
import alien1D from "../../assets/sprites/enemies/alien-1-d.png";
import alien2A from "../../assets/sprites/enemies/alien-2-a.png";
import alien2B from "../../assets/sprites/enemies/alien-2-b.png";
import alien2C from "../../assets/sprites/enemies/alien-2-c.png";
import alien2D from "../../assets/sprites/enemies/alien-2-d.png";
import alien3A from "../../assets/sprites/enemies/alien-3-a.png";
import alien3B from "../../assets/sprites/enemies/alien-3-b.png";
import alien3C from "../../assets/sprites/enemies/alien-3-c.png";
import alien3D from "../../assets/sprites/enemies/alien-3-d.png";
import alien4A from "../../assets/sprites/enemies/alien-4-a.png";
import alien4B from "../../assets/sprites/enemies/alien-4-b.png";
import alien4C from "../../assets/sprites/enemies/alien-4-c.png";
import alien4D from "../../assets/sprites/enemies/alien-4-d.png";

// NPCs ---------------------------------------------------------------------
import angela1 from "../../assets/sprites/npcs/angela-1.png";
import angela2 from "../../assets/sprites/npcs/angela-2.png";
import angela3 from "../../assets/sprites/npcs/angela-3.png";
import angela4 from "../../assets/sprites/npcs/angela-4.png";
import conde1 from "../../assets/sprites/npcs/conde-1.png";
import conde2 from "../../assets/sprites/npcs/conde-2.png";
import conde3 from "../../assets/sprites/npcs/conde-3.png";
import conde4 from "../../assets/sprites/npcs/conde-4.png";

// Items --------------------------------------------------------------------
import coin1 from "../../assets/sprites/items/coin-1.png";
import coin2 from "../../assets/sprites/items/coin-2.png";
import gem from "../../assets/sprites/items/gem.png";
import arrow from "../../assets/sprites/items/arrow.png";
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
import portraitDavid from "../../assets/scenes/portrait-david.png";
import portraitAngela from "../../assets/scenes/portrait-angela.png";
import portraitConde from "../../assets/scenes/portrait-conde.png";
import portraitMonster from "../../assets/scenes/portrait-monster.png";
import endingScene from "../../assets/scenes/ending.png";

// Interface ---------------------------------------------------------------
import dialogBox from "../../assets/ui/dialog-box.png";

// Audio --------------------------------------------------------------------
import music from "../../assets/audio/music.mp3";
import jumpSound from "../../assets/audio/jump.mp3";
import playerDeathSound from "../../assets/audio/player-death.mp3";
import enemyDeathSound from "../../assets/audio/enemy-death.mp3";

export const playerFrames = {
	idle: [playerIdle1],
	walk: [playerWalk1, playerWalk2, playerWalk3, playerWalk2],
	jump: [playerJump],
	fall: [playerFall],
};

export const enemyFrames = {
	slime: {
		idle: [slimeIdle1, slimeIdle2],
		run: [slimeWalk1, slimeWalk2],
		jump: [slimeJump],
		fall: [slimeFall],
	},
	eye: {
		idle: [eye1, eye2, eye3, eye4],
		run: [eye1, eye2, eye3, eye4],
		jump: [eye1],
		fall: [eye1],
	},
	aliens: [
		{ idle: [alien1A, alien1B], run: [alien1A, alien1B], jump: [alien1C], fall: [alien1D] },
		{ idle: [alien2A, alien2B], run: [alien2A, alien2B], jump: [alien2C], fall: [alien2D] },
		{ idle: [alien3A, alien3B], run: [alien3A, alien3B], jump: [alien3C], fall: [alien3D] },
		{ idle: [alien4A, alien4B], run: [alien4A, alien4B], jump: [alien4C], fall: [alien4D] },
	],
};

export const npcFrames = {
	angela: [angela1, angela2, angela3, angela4],
	conde: [conde1, conde2, conde3, conde4],
};

export const itemFrames = {
	coin: [coin1, coin2],
	gem,
	arrow,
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
	david: portraitDavid,
	angela: portraitAngela,
	monster: portraitMonster,
	portraitConde,
	ending: endingScene,
	dialogBox,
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
	...Object.values(enemyFrames)
		.flatMap((group) =>
			Array.isArray(group)
				? group.flatMap((alien) => Object.values(alien).flat())
				: Object.values(group).flat()
		),
	...Object.values(npcFrames).flat(),
	...Object.values(itemFrames).flat(),
	...Object.values(worldTiles),
	...backgrounds,
	...Object.values(sceneFrames).flat(),
	]),
];
