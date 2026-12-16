import { button, clear, el, image, uiRoot } from "./dom";
import {
	angelaFrames,
	backgrounds,
	enemyFrames,
	playerFrames,
	playerShirtFrames,
} from "../game/engine/assets";
import type { Character, StoryLine } from "../game/content/story";
import type { Outfit } from "../game/content/outfits";

interface CastMember {
	readonly frames: readonly string[];
	readonly side: "left" | "right";
}

/** The characters of the story, standing in the scene. */
const CAST: Record<Exclude<Character, "none">, CastMember> = {
	david: { frames: playerFrames.idle, side: "left" },
	angela: { frames: angelaFrames.idle, side: "right" },
	conde: { frames: enemyFrames.conde.idle, side: "right" },
};

export interface DialogAction {
	label: string;
	variant?: string;
	value?: string;
}

export interface DialogOptions {
	text: string;
	name?: string;
	character?: Character;
	/** The scenario of the scene: an index of the backgrounds. */
	scene?: number;
	/** The clothes of the hero, so he wears them in the scene too. */
	outfit?: Outfit;
	actions?: DialogAction[];
	typewriter?: boolean;
}

interface Stage {
	root: HTMLElement;
	name: HTMLElement;
	text: HTMLElement;
	actions: HTMLElement;
}

/** The scenario, the floor and the box of text of the scene. */
function buildStage(options: DialogOptions): Stage {
	const root = el("div", "vn");

	const sky = el("div", "vn__sky");
	const scene = options.scene ?? 0;
	sky.style.backgroundImage = `url(${backgrounds[scene % backgrounds.length]})`;
	root.append(sky);

	root.append(el("div", "vn__floor"));

	const box = el("div", "vn__box panel");
	const body = el("div", "vn__body");

	const name = el("div", "vn__name", options.name ?? "");
	if (options.name) body.append(name);

	const text = el("div", "vn__text");
	const actions = el("div", "vn__actions");
	body.append(text, actions);
	box.append(body);
	root.append(box);

	return { root, name, text, actions };
}

/** Puts the speaker in the scene and returns the stop of the idle animation. */
function addActor(root: HTMLElement, options: DialogOptions): (() => void) | undefined {
	if (!options.character || options.character === "none") return undefined;

	const member = CAST[options.character];
	const actor = el("div", `vn__actor vn__actor--${member.side}`);
	const sprite = image(member.frames[0], "vn__sprite", options.name ?? "");
	actor.append(sprite);

	let jacket: HTMLElement | undefined;
	if (options.character === "david" && options.outfit) {
		jacket = el("div", "vn__jacket");
		const colour = `#${options.outfit.color.toString(16).padStart(6, "0")}`;
		jacket.style.background = colour;
		actor.append(jacket);
	}

	root.append(actor);

	let frame = 0;
	const paint = () => {
		sprite.src = member.frames[frame];
		if (!jacket) return;
		const mask = playerShirtFrames.idle[frame];
		jacket.style.setProperty("mask-image", `url(${mask})`);
		jacket.style.setProperty("-webkit-mask-image", `url(${mask})`);
	};
	paint();

	const timer = setInterval(() => {
		frame = (frame + 1) % member.frames.length;
		paint();
	}, 420);

	return () => clearInterval(timer);
}

const TYPE_SPEED = 16;

/** Shows a line of the scene and resolves with the chosen action value. */
export function showDialog(options: DialogOptions): Promise<string> {
	return new Promise((resolve) => {
		const { root, text, actions } = buildStage(options);
		uiRoot().append(root);
		const stop = addActor(root, options);

		const close = (value: string) => {
			window.removeEventListener("keydown", onKey, true);
			stop?.();
			root.remove();
			resolve(value);
		};

		const addActions = () => {
			for (const action of options.actions ?? [
				{ label: "Continuar", variant: "button--ghost" },
			]) {
				actions.append(
					button(action.label, action.variant ?? "button--ghost", () =>
						close(action.value ?? action.label)
					)
				);
			}
		};

		let index = 0;
		let finished = false;

		const finishTyping = () => {
			if (finished) return;
			finished = true;
			clearInterval(timer);
			text.textContent = options.text;
			addActions();
		};

		const timer = setInterval(() => {
			index += 1;
			text.textContent = options.text.slice(0, index);
			if (index >= options.text.length) finishTyping();
		}, TYPE_SPEED);

		// Space finishes the text and then skips the line. The capture phase
		// keeps the key away from the game input, so the hero does not jump.
		const onKey = (event: KeyboardEvent) => {
			if (event.key !== " " && event.key !== "Enter") return;
			if (event.repeat) return;

			event.preventDefault();
			event.stopPropagation();

			if (!finished) {
				finishTyping();
				return;
			}

			const action = options.actions?.[0];
			close(action?.value ?? action?.label ?? "");
		};
		window.addEventListener("keydown", onKey, true);

		root.addEventListener("click", (event) => {
			if ((event.target as HTMLElement).closest("button")) return;
			finishTyping();
		});

		if (options.typewriter === false) finishTyping();
	});
}

export interface StoryOptions {
	/** The scenario of the scene, an index of the backgrounds. */
	scene?: number;
	/** The clothes of the hero. */
	outfit?: Outfit;
}

export async function story(
	lines: StoryLine[],
	hero = "David",
	options: StoryOptions = {}
): Promise<void> {
	for (const line of lines) {
		await showDialog({
			name: line.speaker === "David" ? hero : line.speaker,
			character: line.character,
			text: line.text.split("David").join(hero),
			scene: options.scene,
			outfit: options.outfit,
		});
	}
}

/** Asks the name of the hero. This is the only free text of the game. */
export function askName(): Promise<string> {
	return new Promise((resolve) => {
		const { root, text, actions } = buildStage({ text: "" });
		const field = el("div", "vn__field");
		const input = el("input", "vn__input");
		input.type = "text";
		input.placeholder = "Tu nombre...";
		input.maxLength = 14;
		input.autocomplete = "off";

		const submit = () => {
			const value = input.value.trim().replace(/\s+/g, " ").slice(0, 14);
			root.remove();
			resolve(value || "David");
		};

		input.addEventListener("keydown", (event) => {
			if (event.key === "Enter") submit();
		});

		field.append(input);
		field.append(button("Comenzar", "", submit));
		text.textContent = "¿Cómo te llamas, héroe?";
		clear(actions);
		actions.append(field);
		uiRoot().append(root);

		window.setTimeout(() => input.focus(), 60);
	});
}
