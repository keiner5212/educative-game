const LEFT_KEYS = ["arrowleft", "a"];
const RIGHT_KEYS = ["arrowright", "d"];
export const JUMP_KEYS = ["arrowup", "w", " "];
export const SHOOT_KEYS = ["k", "x", "j"];

export class Input {
	private readonly held = new Set<string>();
	private readonly pressed = new Set<string>();
	private readonly released = new Set<string>();

	constructor(target: Window = window) {
		target.addEventListener("keydown", (event) => {
			if (event.repeat) return;
			this.held.add(event.key.toLowerCase());
			this.pressed.add(event.key.toLowerCase());
		});

		target.addEventListener("keyup", (event) => {
			this.held.delete(event.key.toLowerCase());
			this.released.add(event.key.toLowerCase());
		});

		target.addEventListener("blur", () => {
			this.held.clear();
		});
	}

	get horizontalAxis(): number {
		const right = RIGHT_KEYS.some((key) => this.held.has(key)) ? 1 : 0;
		const left = LEFT_KEYS.some((key) => this.held.has(key)) ? 1 : 0;
		return right - left;
	}

	isDown(keys: readonly string[]): boolean {
		return keys.some((key) => this.held.has(key));
	}

	consumePressed(keys: readonly string[]): boolean {
		let consumed = false;
		for (const key of keys) {
			if (this.pressed.delete(key)) consumed = true;
		}
		return consumed;
	}

	consumeReleased(keys: readonly string[]): boolean {
		let consumed = false;
		for (const key of keys) {
			if (this.released.delete(key)) consumed = true;
		}
		return consumed;
	}

	clearEdges(): void {
		this.pressed.clear();
		this.released.clear();
	}
}
