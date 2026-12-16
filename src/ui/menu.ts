import { button, el, image, uiRoot } from "./dom";
import { sceneFrames } from "../game/engine/assets";
import { levels } from "../game/content/levels";
import { Gameplay } from "../game/engine/tuning";
import { loadSave, starsOf } from "../game/save";

export interface MenuActions {
	onPlay: () => void;
	onSettings: () => void;
	onCredits: () => void;
	onRules: () => void;
}

export function showMenu(actions: MenuActions): () => void {
	const menu = el("div", "menu");
	const card = el("div", "menu__card panel");

	const title = el("h1", "menu__title");
	title.append("Enigma ");
	const em = el("em", "", "World");
	title.append(em);

	card.append(image(sceneFrames.portraitConde, "menu__art", "Conde Enigma"));
	card.append(title);
	card.append(
		el(
			"p",
			"menu__subtitle",
			"Un juego de adivinanzas, arcos y recuerdos"
		)
	);

	const save = loadSave();
	const total = levels.reduce((sum, level) => sum + starsOf(save, level.id), 0);
	if (total > 0 || save.diamonds > 0) {
		card.append(
			el(
				"p",
				"menu__progress",
				`Estrellas ${total}/${levels.length * Gameplay.STARS_PER_LEVEL} · Diamantes ${save.diamonds}`
			)
		);
	}

	const buttons = el("div", "menu__actions");
	buttons.append(button("Jugar", "", actions.onPlay));
	buttons.append(button("Ajustes", "button--ghost", actions.onSettings));
	buttons.append(button("Reglas", "button--ghost", actions.onRules));
	buttons.append(button("Créditos", "button--ghost", actions.onCredits));
	card.append(buttons);

	card.append(el("p", "menu__footer", "A / D moverse · W / Espacio saltar · K tensar el arco"));

	menu.append(card);
	uiRoot().append(menu);

	return () => menu.remove();
}
