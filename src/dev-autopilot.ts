/**
 * Development helper: opens the screens without playing, so they can be
 * reviewed quickly. Loaded only when the dev server runs with a #play, #shop,
 * #riddle or #result hash; the production bundle never includes it.
 */

import { askRiddle } from "./ui/riddle";
import { showResult } from "./ui/result";
import { showShop } from "./ui/shop";
import { levels } from "./game/content/levels";
import { riddles } from "./game/content/riddles";
import { loadSave } from "./game/save";

export function autopilot(): void {
	const mode = location.hash.slice(1);

	if (mode === "shop") {
		window.setTimeout(() => void showShop(loadSave()), 1200);
		return;
	}

	if (mode === "riddle") {
		window.setTimeout(() => void askRiddle(riddles[0], 2), 1200);
		return;
	}

	if (mode === "result") {
		window.setTimeout(
			() =>
				void showResult(
					{ level: levels[0], stars: 2, diamonds: 3, coins: 8, newStars: 2 },
					true
				),
			1200
		);
		return;
	}

	// #play or #play-N: opens the level N (the first one by default) and walks
	// through its dialogs. Any other #play-* hash only starts the game.
	if (!/^play(-\d+)?$/.test(mode)) return;

	const wanted = Number(mode.split("-")[1] ?? 1);
	window.setInterval(() => {
		const cards = document.querySelectorAll<HTMLButtonElement>(".levels__card");
		const card = cards[wanted - 1];
		const start = document.querySelector<HTMLButtonElement>(".level-card .button");
		const next = document.querySelector<HTMLButtonElement>(".dialog .button");
		const dialog = document.querySelector<HTMLElement>(".dialog");

		if (card && !card.disabled) card.click();
		else if (start) start.click();
		else if (next) next.click();
		else if (dialog) dialog.click();
	}, 250);
}
