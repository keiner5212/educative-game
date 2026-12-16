/*
   Checks every level against the physics: the platforms, the stars, the
   diamonds, the pits and the wall targets must all be reachable.
   Run: pnpm check:levels
*/

import { levels, surfaceHeight } from "../src/game/content/levels.ts";
import {
	JUMP_DISTANCE,
	JUMP_REACH,
} from "../src/game/engine/tuning.ts";

const PLAYER_HEIGHT = 80;
const STOMP_TOLERANCE = 14;
const SPAWN_X = 140;
const SPAWN_SAFE_ZONE = 140;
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
	const found = new Set < Surface > ();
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
		// A button stands on the surface under it, so that surface has to be
		// reachable on foot.
		const height = surfaceHeight(level, target.x);
		const surface = surfaces.find(
			(entry) =>
				entry.height === height &&
				target.x >= entry.x1 &&
				target.x <= entry.x2
		);
		if (surface && found.has(surface)) continue;
		console.log(
			`level ${level.id}: the button at ${target.x} does not stand on a reachable surface`
		);
		problems += 1;
	}

	for (const enemy of level.enemies ?? []) {
		if (ENEMY_HEIGHTS[enemy.kind] <= JUMP_REACH + STOMP_TOLERANCE) {
			// The patrol may not reach the place where the hero appears.
			if (enemy.from < SPAWN_X + SPAWN_SAFE_ZONE) {
				console.log(
					`level ${level.id}: the ${enemy.kind} patrols over the spawn (from ${enemy.from})`
				);
				problems += 1;
			}
			continue;
		}
		console.log(`level ${level.id}: the ${enemy.kind} is too tall to be stomped`);
		problems += 1;
	}

	if (level.boss && level.boss.from < SPAWN_X + SPAWN_SAFE_ZONE) {
		console.log(`level ${level.id}: the count patrols over the spawn`);
		problems += 1;
	}
}

console.log(
	problems === 0
		? `every level is reachable (jump ${Math.round(JUMP_REACH)}px up, ${Math.round(JUMP_DISTANCE)}px across)`
		: `${problems} problems found`
);

process.exit(problems === 0 ? 0 : 1);
