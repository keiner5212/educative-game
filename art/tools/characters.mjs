import { C, Svg } from "./svg.mjs";

const shift = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy]);

/* --------------------------------------------------------------------------
   David: the original silhouette kept and cleaned up.
   A huge spiky hair mass, a small pink face, a short blue jacket with white
   cuffs and thin legs. The hair is the character, so it gets the detail.
-------------------------------------------------------------------------- */

const HAIR = [
	[9, 6],
	[11, 2],
	[13, 5],
	[15, 1],
	[17, 4],
	[19, 0],
	[21, 4],
	[23, 1],
	[25, 5],
	[27, 4],
	[28, 8],
	[30, 10],
	[27, 11],
	[28, 14],
	[24, 13],
	[25, 16],
	[21, 14],
	[22, 17],
	[18, 14],
	[19, 17],
	[15, 14],
	[16, 17],
	[12, 14],
	[13, 17],
	[9, 14],
	[10, 17],
	[6, 13],
	[7, 10],
	[4, 9],
	[7, 7],
];

export function david(pose = {}) {
	const {
		bodyY = 0,
		leftArm = 0,
		rightArm = 0,
		leftLeg = 0,
		rightLeg = 0,
		leftBoot = 0,
		rightBoot = 0,
	} = pose;

	const s = new Svg(32);

	s.rect(13 + leftLeg, 22, 2, 3, C.pants);
	s.rect(19 + rightLeg, 22, 2, 3, C.pants);
	s.rect(12 + leftLeg, 24 + leftBoot, 4, 2, C.boot);
	s.rect(19 + rightLeg, 24 + rightBoot, 4, 2, C.boot);

	s.rect(11, 17 + bodyY, 12, 4, C.jacket);
	s.rect(11, 17 + bodyY, 3, 4, C.jacketLight);
	s.rect(20, 17 + bodyY, 3, 4, C.jacketDark);
	s.rect(15, 17 + bodyY, 4, 3, C.skin);
	s.rect(16, 17 + bodyY, 2, 3, C.skinLight);
	s.rect(9, 19 + bodyY + rightArm, 2, 2, C.cuff);
	s.rect(23, 19 + bodyY + leftArm, 2, 2, C.cuff);
	s.rect(11, 21 + bodyY, 12, 1, C.pantsDark);

	s.rect(12, 12 + bodyY, 10, 6, C.skin);
	s.rect(12, 16 + bodyY, 10, 2, C.skinShade);
	s.rect(14, 13 + bodyY, 2, 2, C.outline);
	s.rect(18, 13 + bodyY, 2, 2, C.outline);
	s.rect(14, 13 + bodyY, 1, 1, C.white);
	s.rect(18, 13 + bodyY, 1, 1, C.white);
	s.rect(16, 16 + bodyY, 3, 1, C.skinDark);

	s.poly(shift(HAIR, 0, bodyY), C.hair);
	s.rect(13, 5 + bodyY, 3, 1, C.hairLight);
	s.rect(19, 4 + bodyY, 2, 1, C.hairLight);
	s.rect(24, 8 + bodyY, 1, 2, C.hairLight);
	s.rect(7, 10 + bodyY, 1, 2, C.hairDark);
	s.rect(22, 15 + bodyY, 2, 1, C.hairDark);

	return s;
}

/* --------------------------------------------------------------------------
   Angela: long golden hair, violet dress.
-------------------------------------------------------------------------- */

export function angela(pose = {}) {
	const { bodyY = 0, hairSway = 0 } = pose;

	const s = new Svg(32);

	s.rect(10, 16 + bodyY, 2, 4, C.skinShade);
	s.rect(20, 16 + bodyY, 2, 4, C.skinShade);

	s.poly(
		[
			[12, 14 + bodyY],
			[19, 14 + bodyY],
			[22, 26 + bodyY],
			[9, 26 + bodyY],
		],
		C.dress
	);
	s.rect(9, 26 + bodyY, 13, 1, C.dressDark);
	s.rect(12, 14 + bodyY, 2, 12, C.dressLight);
	s.rect(18, 14 + bodyY, 2, 12, C.dressDark);
	s.rect(14, 20 + bodyY, 3, 1, C.dressDark);

	s.rect(13, 27, 2, 2, C.skin);
	s.rect(17, 27, 2, 2, C.skin);
	s.rect(12, 29, 3, 1, C.bootDark);
	s.rect(17, 29, 3, 1, C.bootDark);

	s.rect(13, 12 + bodyY, 6, 5, C.skin);
	s.rect(13, 16 + bodyY, 6, 1, C.skinShade);
	s.rect(14, 13 + bodyY, 1, 2, C.outline);
	s.rect(17, 13 + bodyY, 1, 2, C.outline);
	s.rect(14, 13 + bodyY, 1, 1, C.white);
	s.rect(17, 13 + bodyY, 1, 1, C.white);

	s.poly(
		[
			[12, 4 + hairSway],
			[13, 2],
			[15, 3],
			[17, 2],
			[19, 4 - hairSway],
			[20, 7 - hairSway],
			[21, 12 - hairSway],
			[20, 16 + bodyY],
			[18, 15 + bodyY],
			[19, 11],
			[19, 7],
			[12, 7],
			[12, 11],
			[11, 15 + bodyY],
			[10, 16 + bodyY],
			[11, 11 - hairSway],
		],
		C.gold
	);
	s.rect(12, 5, 2, 1, C.goldMid);
	s.rect(17, 4, 2, 1, C.goldMid);
	s.rect(11, 12 - hairSway, 1, 3, C.goldMid);
	s.rect(20, 11 - hairSway, 1, 3, C.goldMid);

	return s;
}

/* --------------------------------------------------------------------------
   Conde Enigma: wild black hair, pale face, dark green coat.
-------------------------------------------------------------------------- */

export function conde(pose = {}) {
	const { bodyY = 0 } = pose;

	const s = new Svg(32);

	s.rect(9, 15 + bodyY, 2, 5, C.coatDark);
	s.rect(9, 20 + bodyY, 2, 2, C.skinPaleShade);

	s.rect(11, 14 + bodyY, 10, 8, C.coat);
	s.rect(11, 14 + bodyY, 3, 8, C.coatLight);
	s.rect(19, 14 + bodyY, 2, 8, C.coatDark);
	s.poly(
		[
			[15, 14 + bodyY],
			[17, 14 + bodyY],
			[16, 19 + bodyY],
		],
		C.skinPale
	);
	s.rect(14, 14 + bodyY, 1, 5, C.coatDark);
	s.rect(17, 14 + bodyY, 1, 5, C.coatDark);
	s.rect(15, 19 + bodyY, 2, 3, C.coatDark);
	s.rect(11, 22 + bodyY, 10, 1, C.outline);
	s.rect(12, 23 + bodyY, 3, 3, C.coatDark);
	s.rect(17, 23 + bodyY, 3, 3, C.coatDark);

	s.rect(12, 10 + bodyY, 8, 5, C.skinPale);
	s.rect(12, 10 + bodyY, 8, 1, C.skinPaleShade);
	s.rect(13, 12 + bodyY, 2, 2, C.outline);
	s.rect(17, 12 + bodyY, 2, 2, C.outline);
	s.rect(14, 12 + bodyY, 1, 1, C.iris);
	s.rect(17, 12 + bodyY, 1, 1, C.iris);
	s.rect(15, 14 + bodyY, 2, 1, C.skinPaleShade);

	s.poly(
		shift(
			[
				[11, 8],
				[12, 3],
				[13, 6],
				[14, 1],
				[16, 5],
				[17, 0],
				[18, 5],
				[20, 1],
				[21, 6],
				[22, 3],
				[23, 8],
				[22, 10],
				[12, 10],
				[10, 9],
			],
			0,
			bodyY
		),
		C.hair
	);
	s.rect(13, 6 + bodyY, 2, 1, C.hairLight);
	s.rect(18, 5 + bodyY, 2, 1, C.hairLight);

	s.rect(21, 15 + bodyY, 2, 5, C.coat);
	s.rect(21, 20 + bodyY, 2, 2, C.skinPaleShade);

	return s;
}

/* --------------------------------------------------------------------------
   Slime
-------------------------------------------------------------------------- */

export function slime(pose = {}) {
	const { squash = 0, stretch = 0 } = pose;

	const s = new Svg(32);
	const rx = 8 + squash - stretch;
	const ry = 8 - squash + stretch;
	const cx = 16;
	const cy = 22 - squash + stretch;

	s.ellipse(cx, cy, rx, ry, C.slimeMid);
	s.ellipse(cx, cy - 1 - squash, rx - 1, ry - 1, C.slime);
	s.rect(cx - rx + 1, cy + ry - 2, rx * 2 - 2, 2, C.slimeDark);
	s.rect(cx - rx + 2, cy + ry - 1, rx * 2 - 4, 1, C.slimeDeep);
	s.rect(cx - rx + 2, cy - ry + 2, 3, 2, C.slime);
	s.rect(cx + rx - 5, cy - ry + 2, 2, 1, C.white);

	s.rect(cx - 5, cy - 3, 4, 5, C.white);
	s.rect(cx + 1, cy - 3, 4, 5, C.white);
	s.rect(cx - 4, cy - 2, 2, 3, C.outline);
	s.rect(cx + 2, cy - 2, 2, 3, C.outline);
	s.rect(cx - 4, cy - 2, 1, 1, C.white);
	s.rect(cx + 2, cy - 2, 1, 1, C.white);
	s.rect(cx - 1, cy + 3, 2, 1, C.slimeDeep);

	return s;
}

/* --------------------------------------------------------------------------
   Evil eye
-------------------------------------------------------------------------- */

export function ojo(pose = {}) {
	const { irisX = 0, irisY = 0, lid = 0 } = pose;

	const s = new Svg(32);

	s.ellipse(16, 17, 10, 10, C.lid);
	s.ellipse(16, 17, 8, 7, C.white);
	s.ellipse(16, 16, 8, 6, C.white);
	s.rect(9, 17, 15, 1, C.white);

	s.ellipse(16 + irisX, 17 + irisY, 4, 4, C.iris);
	s.ellipse(16 + irisX, 17 + irisY, 3, 3, C.irisDark);
	s.rect(15 + irisX, 16 + irisY, 2, 2, C.outline);
	s.rect(13 + irisX, 14 + irisY, 2, 2, C.white);

	s.poly(
		[
			[7, 14 - lid],
			[8, 10 - lid],
			[11, 7 - lid],
			[16, 6 - lid],
			[21, 7 - lid],
			[24, 10 - lid],
			[25, 14 - lid],
			[21, 12 - lid],
			[17, 12 - lid],
			[13, 12 - lid],
			[9, 14 - lid],
		],
		C.lidDark
	);
	s.poly(
		[
			[7, 20 + lid],
			[9, 23 + lid],
			[13, 22 + lid],
			[17, 22 + lid],
			[21, 23 + lid],
			[25, 20 + lid],
			[24, 24 + lid],
			[21, 27 + lid],
			[16, 28 + lid],
			[11, 27 + lid],
			[8, 24 + lid],
		],
		C.lid
	);
	s.poly(
		[
			[8, 9 - lid],
			[3, 4 - lid],
			[10, 7 - lid],
		],
		C.lidDark
	);
	s.poly(
		[
			[24, 9 - lid],
			[29, 4 - lid],
			[22, 7 - lid],
		],
		C.lidDark
	);

	return s;
}

/* --------------------------------------------------------------------------
   Aliens
-------------------------------------------------------------------------- */

const ALIEN_STYLES = [
	{ body: C.alien, mid: C.alienMid, dark: C.alienDark, eyes: [[-3, 0], [3, 0]] },
	{ body: C.slime, mid: C.slimeMid, dark: C.slimeDark, eyes: [[-4, -1], [0, 1], [4, -1]] },
	{ body: C.purple, mid: C.purpleMid, dark: C.purpleDark, eyes: [[0, 0]] },
	{ body: C.amber, mid: C.amberMid, dark: C.amberDark, eyes: [[-3, 0], [3, 0]] },
];

export function alien(styleIndex, pose = {}) {
	const { bob = 0 } = pose;
	const style = ALIEN_STYLES[styleIndex % ALIEN_STYLES.length];

	const s = new Svg(24);
	const cy = 14 + bob;

	s.ellipse(12, cy, 8, 7, style.mid);
	s.ellipse(12, cy - 1, 7, 6, style.body);
	s.rect(6, cy + 4, 9, 1, style.dark);
	s.rect(5, cy + 5, 3, 2, style.dark);
	s.rect(16, cy + 5, 3, 2, style.dark);
	s.rect(7, cy - 5, 2, 1, C.white);

	for (const [dx, dy] of style.eyes) {
		const eyeX = 12 + dx;
		const eyeY = cy + dy;
		s.rect(eyeX - 1, eyeY - 2, 3, 4, C.white);
		s.rect(eyeX - 1, eyeY - 1, 2, 2, C.outline);
	}

	if (styleIndex % 4 === 3) {
		s.poly(
			[
				[6, 7 + bob],
				[3, 1 + bob],
				[8, 3 + bob],
				[9, 7 + bob],
			],
			style.dark
		);
		s.poly(
			[
				[18, 7 + bob],
				[21, 1 + bob],
				[16, 3 + bob],
				[15, 7 + bob],
			],
			style.dark
		);
	}

	return s;
}

/* --------------------------------------------------------------------------
   Items
-------------------------------------------------------------------------- */

export function coin(frame = 0) {
	const s = new Svg(32);
	const rx = frame === 0 ? 9 : 4;

	s.ellipse(16, 16, rx, 10, C.goldDeep);
	s.ellipse(16, 16, rx - 1, 9, C.gold);
	s.ellipse(16, 16, Math.max(1, rx - 4), 5, C.goldLight ?? C.white);
	if (frame === 0) s.rect(13, 12, 2, 2, C.white);

	return s;
}

export function gem() {
	const s = new Svg(32);

	s.poly(
		[
			[16, 4],
			[26, 13],
			[16, 28],
			[6, 13],
		],
		C.gemDark
	);
	s.poly(
		[
			[16, 6],
			[24, 13],
			[16, 25],
			[8, 13],
		],
		C.gem
	);
	s.poly(
		[
			[16, 6],
			[20, 13],
			[16, 18],
			[12, 13],
		],
		C.gemLight
	);
	s.rect(12, 9, 2, 2, C.white);

	return s;
}

function starPoints(cx, cy, outer, inner) {
	const points = [];
	for (let index = 0; index < 10; index++) {
		const radius = index % 2 === 0 ? outer : inner;
		const angle = -Math.PI / 2 + (index * Math.PI) / 5;
		points.push([
			Math.round(cx + Math.cos(angle) * radius),
			Math.round(cy + Math.sin(angle) * radius),
		]);
	}
	return points;
}

export function star() {
	const s = new Svg(32);

	s.poly(starPoints(16, 17, 14, 6), C.goldDark);
	s.poly(starPoints(16, 17, 12, 5), C.gold);
	s.poly(starPoints(16, 16, 6, 3), C.goldLight);
	s.rect(13, 12, 2, 2, C.white);

	return s;
}

export function diamond() {
	const s = new Svg(32);

	s.poly(
		[
			[9, 8],
			[23, 8],
			[29, 14],
			[3, 14],
		],
		C.diamondDark
	);
	s.poly(
		[
			[10, 9],
			[22, 9],
			[27, 13],
			[5, 13],
		],
		C.diamondLight
	);
	s.poly(
		[
			[3, 14],
			[29, 14],
			[16, 29],
		],
		C.diamondDark
	);
	s.poly(
		[
			[5, 14],
			[27, 14],
			[16, 27],
		],
		C.diamond
	);
	s.poly(
		[
			[12, 14],
			[20, 14],
			[16, 27],
		],
		C.diamondDark
	);
	s.rect(11, 10, 3, 2, C.white);

	return s;
}

export function arrowSprite() {
	const s = new Svg(32, 16);
	s.rect(2, 7, 22, 2, C.wood);
	s.rect(2, 7, 22, 1, C.woodLight);
	s.poly(
		[
			[30, 8],
			[23, 4],
			[23, 12],
		],
		C.metal
	);
	s.poly(
		[
			[4, 7],
			[0, 3],
			[8, 7],
		],
		C.cuff
	);
	s.poly(
		[
			[4, 9],
			[0, 13],
			[8, 9],
		],
		C.cuff
	);

	return s;
}

export function door() {
	const s = new Svg(32, 64);

	s.rect(2, 0, 28, 64, C.doorDark);
	s.rect(4, 2, 24, 60, C.door);
	for (let x = 6; x <= 24; x += 6) {
		s.rect(x, 2, 3, 60, C.doorDark);
	}
	s.rect(4, 8, 24, 3, C.doorLight);
	s.rect(4, 50, 24, 3, C.doorLight);
	s.rect(4, 2, 3, 60, C.doorLight);

	return s;
}

export function switchSprite(active = false) {
	const s = new Svg(32);

	s.rect(8, 20, 16, 6, C.stone);
	s.rect(8, 24, 16, 2, C.stoneDark);
	s.ellipse(16, 16, 9, 8, C.stoneDark);
	s.ellipse(16, 16, 8, 7, C.stone);
	s.ellipse(16, 16, 5, 4, active ? C.gold : C.stoneDark);
	if (active) {
		s.rect(14, 14, 2, 2, C.white);
		s.rect(16, 12, 1, 1, C.gold);
	}

	return s;
}

export function heart(empty = false) {
	const s = new Svg(32);

	s.poly(
		[
			[16, 28],
			[5, 17],
			[4, 12],
			[6, 8],
			[10, 6],
			[14, 8],
			[16, 11],
			[18, 8],
			[22, 6],
			[26, 8],
			[28, 12],
			[27, 17],
		],
		empty ? C.heartEmpty : C.heart
	);

	if (!empty) {
		s.rect(9, 10, 3, 3, C.heartLight);
		s.poly(
			[
				[16, 28],
				[5, 17],
				[9, 19],
				[16, 24],
			],
			C.heartDark
		);
	}

	return s;
}
