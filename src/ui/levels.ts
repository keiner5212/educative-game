import { button, el, image, uiRoot } from "./dom";
import { itemFrames } from "../game/engine/assets";
import { Gameplay } from "../game/engine/tuning";
import { isUnlocked, starsOf, type SaveData } from "../game/save";
import type { LevelDefinition } from "../game/content/levels";

export interface LevelSelectOptions {
	levels: LevelDefinition[];
	save: SaveData;
	onShop: () => Promise<void>;
}

/** Screen with every level, its best stars and the lock rule. */
export function showLevelSelect(
	options: LevelSelectOptions
): Promise<LevelDefinition | null> {
	return new Promise((resolve) => {
		const { save } = options;
		const screen = el("div", "levels");
		const panel = el("div", "levels__panel panel");

		const head = el("div", "levels__head");
		const title = el("div", "levels__heading");
		title.append(el("h2", "levels__title", "Niveles"));
		title.append(
			el(
				"p",
				"levels__subtitle",
				`${save.hero || "David"} · gana ${Gameplay.STARS_TO_UNLOCK} estrellas para abrir el siguiente`
			)
		);

		const wallet = el("div", "levels__wallet");
		const coins = el("span", "levels__count", String(save.coins));
		wallet.append(image(itemFrames.coin[0], "levels__icon", "monedas"));
		wallet.append(coins);
		const count = el("span", "levels__count", String(save.diamonds));
		wallet.append(image(itemFrames.diamond, "levels__icon", "diamantes"));
		wallet.append(count);
		wallet.append(
			button("Tienda", "button--ghost", () => {
				void options.onShop().then(() => {
					coins.textContent = String(save.coins);
					count.textContent = String(save.diamonds);
				});
			})
		);
		head.append(title, wallet);

		const grid = el("div", "levels__grid");
		for (const level of options.levels) {
			const unlocked = isUnlocked(save, level.id);
			const best = starsOf(save, level.id);

			const card = el(
				"button",
				`levels__card${unlocked ? "" : " levels__card--locked"}`
			);
			card.type = "button";
			card.disabled = !unlocked;
			card.append(el("span", "levels__number", String(level.id)));
			card.append(el("span", "levels__name", level.name));
			card.append(el("span", "levels__chapter", level.subtitle));

			const stars = el("span", "levels__stars");
			for (let index = 0; index < Gameplay.STARS_PER_LEVEL; index++) {
				stars.append(
					image(
						itemFrames.star,
						`levels__star${index < best ? "" : " levels__star--empty"}`,
						""
					)
				);
			}
			card.append(stars);

			if (!unlocked) {
				const missing = Gameplay.STARS_TO_UNLOCK - starsOf(save, level.id - 1);
				card.append(
					el(
						"span",
						"levels__lock",
						`Faltan ${missing} estrella${missing === 1 ? "" : "s"}`
					)
				);
			}

			card.addEventListener("click", () => {
				screen.remove();
				resolve(level);
			});
			grid.append(card);
		}

		const foot = el("div", "levels__foot");
		foot.append(
			button("Volver al menu", "button--ghost", () => {
				screen.remove();
				resolve(null);
			})
		);

		panel.append(head, grid, foot);
		screen.append(panel);
		uiRoot().append(screen);
	});
}
