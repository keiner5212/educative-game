export interface Box {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
}

export function approach(current: number, target: number, maxDelta: number): number {
	if (current < target) return Math.min(current + maxDelta, target);
	if (current > target) return Math.max(current - maxDelta, target);
	return target;
}

export function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

export function lerp(from: number, to: number, alpha: number): number {
	return from + (to - from) * alpha;
}

/** Frame-rate independent exponential smoothing. */
export function damp(current: number, target: number, smoothing: number, delta: number): number {
	return lerp(current, target, 1 - Math.exp(-smoothing * delta));
}

export function easeInOutCubic(t: number): number {
	return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function boxesOverlap(a: Box, b: Box): boolean {
	return (
		a.x < b.x + b.width &&
		a.x + a.width > b.x &&
		a.y < b.y + b.height &&
		a.y + a.height > b.y
	);
}

/** Rectangle of an actor expressed as top-left + size. */
export function actorBox(actor: {
	x: number;
	y: number;
	width: number;
	height: number;
}): Box {
	return {
		x: actor.x - actor.width / 2,
		y: actor.y - actor.height,
		width: actor.width,
		height: actor.height,
	};
}

export function wait(milliseconds: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
