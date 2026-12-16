import { button, clear, el, image, uiRoot } from "./dom";
import { sceneFrames } from "../game/engine/assets";

const PORTRAITS: Record<string, string | undefined> = {
	david: sceneFrames.david,
	angela: sceneFrames.angela,
	conde: sceneFrames.portraitConde,
	monster: sceneFrames.monster,
	none: undefined,
};

export function portraitOf(name?: string): string | undefined {
	if (!name) return undefined;
	return PORTRAITS[name];
}

export interface DialogAction {
	label: string;
	variant?: string;
	value?: string;
}

export interface DialogOptions {
	text: string;
	name?: string;
	portrait?: string;
	actions?: DialogAction[];
	typewriter?: boolean;
}

function buildShell(options: DialogOptions): {
	dialog: HTMLElement;
	textNode: HTMLElement;
	actionsNode: HTMLElement;
} {
	const dialog = el(
		"div",
		`dialog panel ${options.portrait ? "" : "dialog--no-portrait"}`
	);

	if (options.portrait) {
		dialog.append(image(options.portrait, "dialog__portrait", options.name ?? ""));
	}

	const body = el("div", "dialog__body");
	if (options.name) body.append(el("div", "dialog__name", options.name));

	const textNode = el("div", "dialog__text");
	body.append(textNode);

	const actionsNode = el("div", "dialog__actions");
	body.append(actionsNode);

	dialog.append(body);
	return { dialog, textNode, actionsNode };
}

const TYPE_SPEED = 16;

/** Shows a line of dialogue and resolves with the chosen action value. */
export function showDialog(options: DialogOptions): Promise<string> {
	return new Promise((resolve) => {
		const root = uiRoot();
		const { dialog, textNode, actionsNode } = buildShell(options);
		root.append(dialog);

		const close = (value: string) => {
			window.removeEventListener("keydown", onKey, true);
			dialog.remove();
			resolve(value);
		};

		const addActions = () => {
			for (const action of options.actions ?? [
				{ label: "Continuar", variant: "button--ghost" },
			]) {
				actionsNode.append(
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
			textNode.textContent = options.text;
			addActions();
		};

		const timer = setInterval(() => {
			index += 1;
			textNode.textContent = options.text.slice(0, index);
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

		dialog.addEventListener("click", (event) => {
			if ((event.target as HTMLElement).closest("button")) return;
			finishTyping();
		});

		if (options.typewriter === false) finishTyping();
	});
}

export async function story(
	lines: Array<{ name?: string; portrait?: string; text: string }>,
	hero = "David"
): Promise<void> {
	for (const line of lines) {
		await showDialog({
			name: line.name === "David" ? hero : line.name,
			text: line.text.split("David").join(hero),
			portrait: portraitOf(line.portrait),
		});
	}
}

/** Asks the name of the hero. This is the only free text of the game. */
export function askName(): Promise<string> {
	return new Promise((resolve) => {
		const { dialog, textNode, actionsNode } = buildShell({ text: "" });
		const field = el("div", "dialog__field");
		const input = el("input", "dialog__input");
		input.type = "text";
		input.placeholder = "Tu nombre...";
		input.maxLength = 14;
		input.autocomplete = "off";

		const submit = () => {
			const value = input.value.trim().replace(/\s+/g, " ").slice(0, 14);
			dialog.remove();
			resolve(value || "David");
		};

		input.addEventListener("keydown", (event) => {
			if (event.key === "Enter") submit();
		});

		field.append(input);
		field.append(button("Comenzar", "", submit));
		textNode.textContent = "¿Cómo te llamas, héroe?";
		clear(actionsNode);
		actionsNode.append(field);
		uiRoot().append(dialog);

		window.setTimeout(() => input.focus(), 60);
	});
}
