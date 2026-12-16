/*
   Checks every level against the physics: the platforms, the stars, the
   diamonds, the pits and the wall targets must all be reachable.
   Run: pnpm check:levels
*/

import { levels } from "../src/game/content/levels.ts";
import {
	JUMP_DISTANCE,
	JUMP_REACH,
	Physics,
} from "../src/game/engine/tuning.ts";

const PLAYER_HEIGHT = 80;
const BOW_HEIGHT = 50;
const TARGET_BOX = 56;
const STOMP_TOLERANCE = 14;
const ENEMY_HEIGHTS: Record<string, number> = {
	slime: 50,
	eye: 60,
	alien: 44,
	conde: 98,
};

interface Surface {
	x1: number;
	x2: number;
	height: number;
	label: string;
}

function surfacesOf(level: (typeof levels)[number]): Surface[] {
	const surfaces: Surface[] = level.ground.map(([from, to]) => ({
		x1: from,
		x2: to,
		height: 0,
		label: `ground ${from}-${to}`,
	}));
	for (const platform of level.platforms ?? []) {
		surfaces.push({
			x1: platform.x,
			x2: platform.x + platform.width,
			height: platform.dy,
			label: `platform ${platform.x}`,
		});
	}
	return surfaces;
}

/** The surfaces the hero can get to, jumping from the ground. */
function reachable(surfaces: Surface[]): Set<Surface> {
	const found = new Set<Surface>();
	const queue: Surface[] = [];

	for (const surface of surfaces) {
		if (surface.height !== 0) continue;
		found.add(surface);
		queue.push(surface);
	}

	while (queue.length > 0) {
		const current = queue.shift()!;
		for (const other of surfaces) {
			if (found.has(other)) continue;
			if (other.height - current.height > JUMP_REACH) continue;
			const gap = Math.max(current.x1 - other.x2, other.x1 - current.x2, 0);
			if (gap > JUMP_DISTANCE) continue;
			found.add(other);
			queue.push(other);
		}
	}

	return found;
}

/** Height of the arrow over the ground at a distance, with the full charge. */
function arrowHeight(distance: number, from = 0): number {
	const speed = Physics.ARROW_SPEED;
	const angle = Physics.ARROW_ANGLE;
	const vx = Math.cos(angle) * speed;
	const vy = Math.sin(angle) * speed;
	return (
		from +
		BOW_HEIGHT +
		(vy / vx) * distance -
		(Physics.ARROW_GRAVITY * distance * distance) / (2 * vx * vx)
	);
}

let problems = 0;

for (const level of levels) {
	const surfaces = surfacesOf(level);
	const found = reachable(surfaces);

	for (const surface of surfaces) {
		if (found.has(surface)) continue;
		console.log(
			`level ${level.id}: ${surface.label} (dy ${surface.height}) is not reachable`
		);
		problems += 1;
	}

	let cursor = 0;
	for (const [from, to] of [...level.ground].sort((a, b) => a[0] - b[0])) {
		if (from <= cursor) {
			cursor = Math.max(cursor, to);
			continue;
		}
		const width = to - from;
		const helped = surfaces.some(
			(surface) => surface.x1 < to && surface.x2 > from && found.has(surface)
		);
		if (width > JUMP_DISTANCE && !helped) {
			console.log(`level ${level.id}: the pit ${from}-${to} (${width}px) is too wide`);
			problems += 1;
		}
		cursor = Math.max(cursor, to);
	}

	for (const [kind, list] of [
		["star", level.stars],
		["diamond", level.diamonds ?? []],
	] as const) {
		for (const item of list) {
			const reachableItem = [...found].some(
				(surface) =>
					item.dy >= surface.height - 20 &&
					item.dy <= surface.height + JUMP_REACH + PLAYER_HEIGHT &&
					item.x >= surface.x1 - 60 &&
					item.x <= surface.x2 + 60
			);
			if (reachableItem) continue;
			console.log(
				`level ${level.id}: the ${kind} at ${item.x},${item.dy} is not reachable`
			);
			problems += 1;
		}
	}

	for (const target of level.targets ?? []) {
		// The hero can stand anywhere on a surface, so every distance from the
		// target to the surface is a possible shot.
		let hit = false;
		for (const surface of found) {
			for (let gap = 0; gap <= 700 && !hit; gap += 5) {
				const from = target.x - gap;
				if (from < surface.x1 || from > surface.x2) continue;
				if (Math.abs(arrowHeight(gap, surface.height) - target.dy) <= TARGET_BOX / 2) {
					hit = true;
				}
			}
		}
		if (hit) continue;
		console.log(
			`level ${level.id}: the target at ${target.x},${target.dy} cannot be hit (the arrow peaks at ${Math.round(
				arrowHeight(400)
			)}px around 400px)`
		);
		problems += 1;
	}

	for (const enemy of level.enemies ?? []) {
		if (ENEMY_HEIGHTS[enemy.kind] <= JUMP_REACH + STOMP_TOLERANCE) continue;
		console.log(`level ${level.id}: the ${enemy.kind} is too tall to be stomped`);
		problems += 1;
	}
}

console.log(
	problems === 0
		? `every level is reachable (jump ${Math.round(JUMP_REACH)}px up, ${Math.round(JUMP_DISTANCE)}px across)`
		: `${problems} problems found`
);

process.exit(problems === 0 ? 0 : 1);
