import { button, el, uiRoot } from "./dom";
import {
	CATEGORY_NAMES,
	shuffledOptions,
	type Riddle,
} from "../game/content/riddles";

export interface RiddleOutcome {
	correct: boolean;
	usedWildcard: boolean;
}

const LETTERS = ["A", "B", "C", "D"];

/**
 * Shows a riddle with its four options. The player picks one, the answer is
 * marked and the outcome resolves. A wildcard discards two wrong options.
 */
export function askRiddle(riddle: Riddle, wildcards: number): Promise<RiddleOutcome> {
	return new Promise((resolve) => {
		const dialog = el("div", "dialog panel dialog--no-portrait riddle");
		const body = el("div", "dialog__body");

		const head = el("div", "riddle__head");
		head.append(el("span", "dialog__name", "Enigma"));
		head.append(el("span", "riddle__badge", CATEGORY_NAMES[riddle.category]));

		const text = el("div", "dialog__text", riddle.question);
		const hint = el("div", "riddle__hint");
		const options = el("div", "riddle__options");
		const tools = el("div", "riddle__tools");

		const answers = shuffledOptions(riddle);
		const nodes: HTMLButtonElement[] = [];
		let usedWildcard = false;
		let done = false;

		const finish = (correct: boolean) => {
			if (done) return;
			done = true;
			window.removeEventListener("keydown", onKey);
			window.setTimeout(() => {
				dialog.remove();
				resolve({ correct, usedWildcard });
			}, 900);
		};

		const choose = (index: number) => {
			const node = nodes[index];
			if (!node || node.disabled) return;
			const correct = answers[index] === riddle.answer;
			node.classList.add(correct ? "riddle__option--right" : "riddle__option--wrong");
			for (const other of nodes) other.disabled = true;
			finish(correct);
		};

		answers.forEach((answer, index) => {
			const node = el("button", "riddle__option");
			node.type = "button";
			node.append(el("span", "riddle__letter", LETTERS[index]));
			node.append(el("span", "riddle__answer", answer));
			node.addEventListener("click", () => choose(index));
			nodes.push(node);
			options.append(node);
		});

		const hintButton = button("Ver pista", "button--ghost", () => {
			hint.textContent = riddle.hint;
			hintButton.remove();
		});
		tools.append(hintButton);

		if (wildcards > 0) {
			const wildcard = button(`Comodín 50/50 (${wildcards})`, "button--ghost", () => {
				usedWildcard = true;
				const wrong = answers
					.map((answer, index) => ({ answer, index }))
					.filter((entry) => entry.answer !== riddle.answer)
					.slice(0, 2);
				for (const entry of wrong) nodes[entry.index].disabled = true;
				wildcard.remove();
			});
			tools.append(wildcard);
		}

		const onKey = (event: KeyboardEvent) => {
			const index = ["1", "2", "3", "4"].indexOf(event.key);
			if (index >= 0) choose(index);
		};
		window.addEventListener("keydown", onKey);

		body.append(head, text, hint, options, tools);
		dialog.append(body);
		uiRoot().append(dialog);
	});
}
