import type { StoryLine } from "./story";

export type EnemyKind = "slime" | "eye" | "alien";

export interface PlatformDefinition {
	x: number;
	/** Height above the ground. */
	dy: number;
	width: number;
	move?: { axis?: "x" | "y"; range: number; speed: number };
}

export interface LevelDefinition {
	id: number;
	name: string;
	subtitle: string;
	hint: string;
	width: number;
	/** Walkable spans in world coordinates. Everything else is a pit. */
	ground: Array<[number, number]>;
	platforms?: PlatformDefinition[];
	coins?: Array<{ x: number; dy: number }>;
	/** Exactly three, they are the stars of the level. */
	stars: Array<{ x: number; dy: number }>;
	diamonds?: Array<{ x: number; dy: number }>;
	enemies?: Array<{
		kind: EnemyKind;
		x: number;
		from: number;
		to: number;
		variant?: number;
	}>;
	/** Wall targets that open a door when an arrow hits them. */
	targets?: Array<{ id: string; x: number; opens: string }>;
	doors?: Array<{ id: string; x: number }>;
	boss?: { x: number; from: number; to: number };
	exit: { x: number; dy: number };
}

/**
 * Height of the surface under a world x: the platform that covers it, or the
 * ground when there is none. A button always stands on this surface.
 */
export function surfaceHeight(level: LevelDefinition, x: number): number {
	let height = 0;
	for (const platform of level.platforms ?? []) {
		if (x < platform.x || x > platform.x + platform.width) continue;
		if (platform.move) continue;
		height = Math.max(height, platform.dy);
	}
	return height;
}

const COIN = 46;

export const levels: LevelDefinition[] = [
	{
		id: 1,
		name: "El bosque de los enigmas",
		subtitle: "Capítulo 1",
		hint: "A y D para moverte, W o Espacio para saltar. Coge las tres estrellas y llega a la gema.",
		width: 2600,
		ground: [[0, 2600]],
		platforms: [
			{ x: 600, dy: 80, width: 170 },
			{ x: 830, dy: 160, width: 170 },
			{ x: 1500, dy: 90, width: 180 },
		],
		coins: [
			{ x: 320, dy: COIN },
			{ x: 380, dy: COIN + 40 },
			{ x: 440, dy: COIN },
			{ x: 900, dy: COIN },
			{ x: 960, dy: COIN + 40 },
			{ x: 1020, dy: COIN },
			{ x: 1560, dy: COIN },
			{ x: 1620, dy: COIN + 40 },
		],
		stars: [
			{ x: 915, dy: 220 },
			{ x: 1590, dy: 150 },
			{ x: 2250, dy: 60 },
		],
		diamonds: [
			{ x: 520, dy: 60 },
			{ x: 1250, dy: 60 },
			{ x: 1950, dy: 60 },
		],
		enemies: [{ kind: "slime", x: 1100, from: 1000, to: 1450 }],
		exit: { x: 2460, dy: 40 },
	},
	{
		id: 2,
		name: "El puente roto",
		subtitle: "Capítulo 2",
		hint: "Salta a la plataforma del barranco y pisa el botón de piedra: la puerta se abrirá.",
		width: 3200,
		ground: [
			[0, 900],
			[1060, 2000],
			[2160, 3200],
		],
		platforms: [
			{ x: 880, dy: 80, width: 140 },
			{ x: 1290, dy: 110, width: 160 },
			{ x: 1990, dy: 90, width: 150 },
		],
		coins: [
			{ x: 700, dy: COIN },
			{ x: 1200, dy: COIN },
			{ x: 1260, dy: COIN + 40 },
			{ x: 1700, dy: COIN },
			{ x: 2400, dy: COIN },
			{ x: 2460, dy: COIN + 40 },
		],
		stars: [
			{ x: 950, dy: 140 },
			{ x: 1370, dy: 170 },
			{ x: 2700, dy: 60 },
		],
		diamonds: [
			{ x: 500, dy: 60 },
			{ x: 1800, dy: 60 },
			{ x: 2550, dy: 60 },
			{ x: 2950, dy: 60 },
		],
		enemies: [{ kind: "alien", x: 1500, from: 1150, to: 1850, variant: 1 }],
		targets: [{ id: "target-1", x: 2080, opens: "door-1" }],
		doors: [{ id: "door-1", x: 2260 }],
		exit: { x: 3080, dy: 40 },
	},
	{
		id: 3,
		name: "La cripta del ojo",
		subtitle: "Capítulo 3",
		hint: "Las plataformas flotantes se atraviesan desde abajo. El botón de la cripta abre la puerta.",
		width: 2800,
		ground: [
			[0, 700],
			[1500, 2800],
		],
		platforms: [
			{ x: 740, dy: 80, width: 150 },
			{ x: 960, dy: 130, width: 150 },
			{ x: 1180, dy: 80, width: 150, move: { range: 130, speed: 70 } },
			{ x: 1900, dy: 110, width: 160 },
		],
		coins: [
			{ x: 800, dy: 130 },
			{ x: 1030, dy: 180 },
			{ x: 1620, dy: COIN },
			{ x: 1680, dy: COIN + 40 },
			{ x: 2300, dy: COIN },
		],
		stars: [
			{ x: 1180, dy: 140 },
			{ x: 860, dy: 120 },
			{ x: 1980, dy: 170 },
		],
		diamonds: [
			{ x: 400, dy: 60 },
			{ x: 1750, dy: 60 },
			{ x: 2150, dy: 60 },
		],
		enemies: [{ kind: "eye", x: 1700, from: 1550, to: 2150 }],
		targets: [{ id: "target-2", x: 2080, opens: "door-2" }],
		doors: [{ id: "door-2", x: 2320 }],
		exit: { x: 2680, dy: 40 },
	},
	{
		id: 4,
		name: "La sala del conde",
		subtitle: "Capítulo 4",
		hint: "El Conde embiste. Tres pisotones en la cabeza y se rinde: salta sobre él.",
		width: 2400,
		ground: [[0, 2400]],
		platforms: [
			{ x: 700, dy: 120, width: 160 },
			{ x: 1500, dy: 120, width: 160 },
		],
		coins: [
			{ x: 780, dy: 170 },
			{ x: 840, dy: 170 },
			{ x: 1580, dy: 170 },
			{ x: 1640, dy: 170 },
		],
		stars: [
			{ x: 780, dy: 180 },
			{ x: 1580, dy: 180 },
			{ x: 1150, dy: 60 },
		],
		diamonds: [
			{ x: 400, dy: 60 },
			{ x: 1000, dy: 60 },
			{ x: 2000, dy: 60 },
		],
		enemies: [{ kind: "slime", x: 500, from: 300, to: 800 }],
		boss: { x: 1800, from: 1200, to: 2200 },
		exit: { x: 2300, dy: 40 },
	},
	{
		id: 5,
		name: "La torre",
		subtitle: "Capítulo 5",
		hint: "Sube por los escalones de piedra: el botón está en lo alto de la torre.",
		width: 3000,
		ground: [
			[0, 800],
			[960, 1700],
			[1860, 3000],
		],
		platforms: [
			{ x: 820, dy: 80, width: 140 },
			{ x: 1040, dy: 80, width: 150 },
			{ x: 1220, dy: 160, width: 150 },
			{ x: 1400, dy: 240, width: 150 },
			{ x: 1580, dy: 320, width: 150 },
			{ x: 1720, dy: 90, width: 130 },
			{ x: 2300, dy: 100, width: 160 },
			{ x: 2480, dy: 190, width: 160 },
		],
		coins: [
			{ x: 300, dy: COIN },
			{ x: 360, dy: COIN + 40 },
			{ x: 1110, dy: 130 },
			{ x: 1290, dy: 210 },
			{ x: 1470, dy: 290 },
			{ x: 2100, dy: COIN },
			{ x: 2700, dy: COIN },
		],
		stars: [
			{ x: 1655, dy: 380 },
			{ x: 890, dy: 140 },
			{ x: 2560, dy: 250 },
		],
		diamonds: [
			{ x: 600, dy: 60 },
			{ x: 1650, dy: 60 },
			{ x: 2000, dy: 60 },
			{ x: 2850, dy: 60 },
		],
		enemies: [
			{ kind: "slime", x: 400, from: 250, to: 750 },
			{ kind: "alien", x: 1300, from: 1000, to: 1650, variant: 3 },
			{ kind: "eye", x: 2200, from: 1900, to: 2450 },
		],
		targets: [{ id: "target-3", x: 2560, opens: "door-3" }],
		doors: [{ id: "door-3", x: 2760 }],
		exit: { x: 2920, dy: 40 },
	},
	{
		id: 6,
		name: "El río de cristal",
		subtitle: "Capítulo 6",
		hint: "Las plataformas viajan sobre el río. Espera el momento, salta y no mires abajo.",
		width: 3400,
		ground: [
			[0, 600],
			[1500, 2100],
			[2700, 3400],
		],
		platforms: [
			{ x: 650, dy: 70, width: 140, move: { range: 200, speed: 80 } },
			{ x: 1050, dy: 130, width: 140, move: { axis: "y", range: 90, speed: 60 } },
			{ x: 1250, dy: 70, width: 140, move: { range: 150, speed: 90 } },
			{ x: 2150, dy: 80, width: 150, move: { range: 180, speed: 70 } },
			{ x: 2420, dy: 140, width: 150 },
		],
		coins: [
			{ x: 300, dy: COIN },
			{ x: 360, dy: COIN + 40 },
			{ x: 1600, dy: COIN },
			{ x: 1660, dy: COIN + 40 },
			{ x: 1900, dy: COIN },
			{ x: 3000, dy: COIN },
		],
		stars: [
			{ x: 1120, dy: 240 },
			{ x: 1320, dy: 130 },
			{ x: 2495, dy: 200 },
		],
		diamonds: [
			{ x: 480, dy: 60 },
			{ x: 1750, dy: 60 },
			{ x: 2000, dy: 60 },
			{ x: 3100, dy: 60 },
		],
		enemies: [
			{ kind: "alien", x: 1800, from: 1550, to: 2050, variant: 0 },
			{ kind: "alien", x: 3000, from: 2750, to: 3300, variant: 2 },
		],
		exit: { x: 3280, dy: 40 },
	},
	{
		id: 7,
		name: "Las minas del eco",
		subtitle: "Capítulo 7",
		hint: "Cada hueco es una caída. Pisa el botón de la plataforma antes de seguir.",
		width: 3600,
		ground: [
			[0, 700],
			[900, 1500],
			[1700, 2300],
			[2500, 3600],
		],
		platforms: [
			{ x: 720, dy: 80, width: 150 },
			{ x: 1150, dy: 120, width: 160 },
			{ x: 1520, dy: 90, width: 160, move: { range: 120, speed: 75 } },
			{ x: 1900, dy: 120, width: 170 },
			{ x: 2320, dy: 80, width: 150 },
		],
		coins: [
			{ x: 300, dy: COIN },
			{ x: 1000, dy: COIN },
			{ x: 1060, dy: COIN + 40 },
			{ x: 1800, dy: COIN },
			{ x: 2100, dy: COIN },
			{ x: 2900, dy: COIN },
			{ x: 2960, dy: COIN + 40 },
		],
		stars: [
			{ x: 1230, dy: 180 },
			{ x: 1985, dy: 190 },
			{ x: 3100, dy: 60 },
		],
		diamonds: [
			{ x: 500, dy: 60 },
			{ x: 1400, dy: 60 },
			{ x: 2200, dy: 60 },
			{ x: 2800, dy: 60 },
			{ x: 3400, dy: 60 },
		],
		enemies: [
			{ kind: "slime", x: 400, from: 250, to: 650 },
			{ kind: "eye", x: 1300, from: 950, to: 1450 },
			{ kind: "alien", x: 2700, from: 2550, to: 3200, variant: 3 },
		],
		targets: [{ id: "target-4", x: 2380, opens: "door-4" }],
		doors: [{ id: "door-4", x: 2600 }],
		exit: { x: 3480, dy: 40 },
	},
	{
		id: 8,
		name: "El salón del trono",
		subtitle: "Capítulo 8",
		hint: "El último duelo. El Conde vuelve a embestir y esta vez el suelo también se mueve.",
		width: 3000,
		ground: [
			[0, 1200],
			[1400, 3000],
		],
		platforms: [
			{ x: 1210, dy: 80, width: 180, move: { range: 60, speed: 50 } },
			{ x: 600, dy: 100, width: 160 },
			{ x: 1900, dy: 110, width: 170 },
			{ x: 2100, dy: 190, width: 170 },
		],
		coins: [
			{ x: 300, dy: COIN },
			{ x: 360, dy: COIN + 40 },
			{ x: 680, dy: 150 },
			{ x: 1600, dy: COIN },
			{ x: 1660, dy: COIN + 40 },
			{ x: 2700, dy: COIN },
		],
		stars: [
			{ x: 680, dy: 160 },
			{ x: 2185, dy: 250 },
			{ x: 2500, dy: 60 },
		],
		diamonds: [
			{ x: 450, dy: 60 },
			{ x: 1000, dy: 60 },
			{ x: 1800, dy: 60 },
			{ x: 2850, dy: 60 },
		],
		enemies: [{ kind: "slime", x: 800, from: 500, to: 1150 }],
		boss: { x: 2300, from: 1500, to: 2800 },
		exit: { x: 2900, dy: 40 },
	},
];

/** Intro and outro dialogue per level, kept next to the level data. */
export const levelStories: Record<number, { intro: StoryLine[]; outro: StoryLine[] }> = {
	1: {
		intro: [
			{
				speaker: "Narrador",
				character: "none",
				text: "Bosque de los Enigmas. Aquí el suelo es firme, el aire huele a musgo y cada criatura hace la misma pregunta al que pasa.",
			},
			{
				speaker: "David",
				character: "david",
				text: "Si respondo bien, sigo. Si fallo... me juego una vida. Está bien. Tengo cuatro y una promesa.",
			},
		],
		outro: [
			{
				speaker: "David",
				character: "david",
				text: "La gema del bosque. Dicen que abre el puente viejo... pero el puente está roto.",
			},
			{
				speaker: "Narrador",
				character: "none",
				text: "En el roble hueco, una puerta espera desde hace cien años. Y un rótulo de metal: «piensa antes de cruzar».",
			},
		],
	},
	2: {
		intro: [
			{
				speaker: "David",
				character: "david",
				text: "Un botón de piedra y una puerta cerrada. Todo lo que sé del mundo cabe en acertar a tiempo.",
			},
			{
				speaker: "Narrador",
				character: "none",
				text: "Cruza el barranco. Pisa el botón de la plataforma para levantar la puerta de piedra. Los huecos no perdonan: calcula el salto.",
			},
		],
		outro: [
			{
				speaker: "Conde Enigma",
				character: "conde",
				text: "Has abierto mi puerta con las manos. Un leñador no necesita más. Te cuento algo: yo también amé. Y también se me olvidó su voz.",
			},
			{
				speaker: "David",
				character: "david",
				text: "¡No hables de Angela! ¿Qué le has hecho?",
			},
			{
				speaker: "Conde Enigma",
				character: "conde",
				text: "Todavía nada. Por ahora solo le presto mis recuerdos. Los míos son más tranquilos.",
			},
		],
	},
	3: {
		intro: [
			{
				speaker: "Narrador",
				character: "none",
				text: "La cripta del Ojo. Las plataformas flotan sobre un pozo sin fondo y el Ojo Malvado vigila el mecanismo.",
			},
			{
				speaker: "David",
				character: "david",
				text: "Piso el botón del pasillo. Si la puerta se cierra, la cripta se traga el pasillo.",
			},
		],
		outro: [
			{
				speaker: "Angela",
				character: "angela",
				text: "David... ya no recuerdo el color de tus ojos. Corre.",
			},
			{
				speaker: "David",
				character: "david",
				text: "Aguanta. Estoy a dos puertas.",
			},
		],
	},
	4: {
		intro: [
			{
				speaker: "Conde Enigma",
				character: "conde",
				text: "Bienvenido a mi salón. Aquí no hay adivinanzas: aquí solo hay tres pisotones y un viejo con prisa.",
			},
			{
				speaker: "David",
				character: "david",
				text: "Tres pisotones. Tres recuerdos tuyos que voy a devolverte... aunque no quiera.",
			},
		],
		outro: [
			{
				speaker: "Conde Enigma",
				character: "conde",
				text: "Ah... ya recuerdo su nombre. Y duele tanto como entonces. Toma. La llave de la torre. No vuelvas.",
			},
			{
				speaker: "David",
				character: "david",
				text: "Volveré. Pero con Angela, no con tu llave.",
			},
		],
	},
	5: {
		intro: [
			{
				speaker: "Narrador",
				character: "none",
				text: "La torre. Todo lo aprendido sirve aquí: monedas para la ropa, botones para las puertas y una puerta que solo se abre desde dentro.",
			},
			{
				speaker: "David",
				character: "david",
				text: "Última puerta. Última pregunta. Y después, casa.",
			},
		],
		outro: [
			{
				speaker: "Narrador",
				character: "none",
				text: "La torre se abre hacia el río. Abajo, el agua brilla como el cristal y el camino sigue.",
			},
		],
	},
	6: {
		intro: [
			{
				speaker: "Narrador",
				character: "none",
				text: "El río de cristal. Las plataformas no se quedan quietas: suben, bajan y cruzan el cauce sin avisar.",
			},
			{
				speaker: "David",
				character: "david",
				text: "Un paso en falso y el río me lleva. Respira, espera y salta.",
			},
		],
		outro: [
			{
				speaker: "Angela",
				character: "angela",
				text: "Te oigo desde aquí. Cada vez más cerca... no te detengas.",
			},
		],
	},
	7: {
		intro: [
			{
				speaker: "Narrador",
				character: "none",
				text: "Las minas del eco. Cada hueco es una caída y cada eco repite la pregunta que no supiste responder.",
			},
			{
				speaker: "David",
				character: "david",
				text: "Ya no me dan miedo las preguntas. Me dan miedo los huecos.",
			},
		],
		outro: [
			{
				speaker: "Conde Enigma",
				character: "conde",
				text: "Sigues aquí. Empiezo a pensar que el que roba recuerdos debería aprender de ti.",
			},
		],
	},
	8: {
		intro: [
			{
				speaker: "Conde Enigma",
				character: "conde",
				text: "Mi salón, mi trono y mi última oportunidad. Si me quitas los recuerdos, no me quedará nada.",
			},
			{
				speaker: "David",
				character: "david",
				text: "Por eso mismo voy a devolvértelos. Todos. Empezando por los de ella.",
			},
		],
		outro: [],
	},
};
