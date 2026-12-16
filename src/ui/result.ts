import { button, el, image, uiRoot } from "./dom";
import { itemFrames } from "../game/engine/assets";
import { Gameplay } from "../game/engine/tuning";
import type { LevelDefinition } from "../game/content/levels";

export interface LevelResult {
	level: LevelDefinition;
	stars: number;
	diamonds: number;
	coins: number;
	newStars: number;
}

export type ResultChoice = "retry" | "levels" | "next";

/** Summary of a finished level, with the stars won in this run. */
export function showResult(
	result: LevelResult,
	canGoNext: boolean
): Promise<ResultChoice> {
	return new Promise((resolve) => {
		const overlay = el("div", "overlay");
		const modal = el("div", "modal panel result");

		modal.append(el("div", "level-card__eyebrow", result.level.subtitle));
		modal.append(el("h2", "modal__title", result.level.name));

		const stars = el("div", "result__stars");
		for (let index = 0; index < Gameplay.STARS_PER_LEVEL; index++) {
			const star = image(
				itemFrames.star,
				`result__star${index < result.stars ? "" : " result__star--empty"}`,
				""
			);
			star.style.animationDelay = `${index * 160}ms`;
			stars.append(star);
		}
		modal.append(stars);

		const stats = el("div", "result__stats");
		const row = (icon: string, label: string, value: string) => {
			const line = el("div", "result__row");
			line.append(image(icon, "result__icon", ""));
			line.append(el("span", "result__label", label));
			line.append(el("span", "result__value", value));
			stats.append(line);
		};
		row(itemFrames.diamond, "Diamantes", `+${result.diamonds}`);
		row(itemFrames.coin[0], "Monedas", `+${result.coins}`);
		if (result.newStars > 0) {
			row(itemFrames.star, "Estrellas nuevas", `+${result.newStars}`);
		}
		modal.append(stats);

		if (result.stars < Gameplay.STARS_TO_UNLOCK) {
			modal.append(
				el(
					"p",
					"result__note",
					`Con ${Gameplay.STARS_TO_UNLOCK} estrellas se abre el siguiente nivel.`
				)
			);
		}

		const actions = el("div", "modal__actions");
		const close = (value: ResultChoice) => {
			overlay.remove();
			resolve(value);
		};
		actions.append(button("Repetir", "button--ghost", () => close("retry")));
		actions.append(button("Niveles", "button--ghost", () => close("levels")));
		if (canGoNext) {
			actions.append(button("Siguiente", "", () => close("next")));
		}
		modal.append(actions);

		overlay.append(modal);
		uiRoot().append(overlay);
	});
}
