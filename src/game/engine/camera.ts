import { clamp, damp } from "./utils";
import { Camera as CameraTuning } from "./tuning";

/** Follows the player with a lookahead and never leaves the level. */
export class Camera {
	x = 0;

	update(
		delta: number,
		targetX: number,
		levelWidth: number,
		viewWidth: number
	): void {
		const desired = clamp(
			targetX - viewWidth * CameraTuning.LOOKAHEAD,
			0,
			Math.max(0, levelWidth - viewWidth)
		);
		this.x = damp(this.x, desired, CameraTuning.SMOOTHING, delta);
	}

	get parallax(): number {
		return this.x * CameraTuning.PARALLAX;
	}
}
