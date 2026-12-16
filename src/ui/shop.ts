import { button, el, image, uiRoot } from "./dom";
import { itemFrames } from "../game/engine/assets";
import { Gameplay } from "../game/engine/tuning";
import { writeSave, type SaveData } from "../game/save";

interface ShopItem {
	name: string;
	description: string;
	cost: number;
	available: (save: SaveData) => boolean;
	buy: (save: SaveData) => void;
}

const ITEMS: ShopItem[] = [
	{
		name: "Vida extra",
		description: `Suma una vida a todas las partidas (máximo ${Gameplay.MAX_LIVES_BONUS}).`,
		cost: 8,
		available: (save) => save.livesBonus < Gameplay.MAX_LIVES_BONUS,
		buy: (save) => {
			save.livesBonus += 1;
		},
	},
	{
		name: "Comodín 50/50",
		description: "Descarta dos opciones falsas en una adivinanza.",
		cost: 3,
		available: () => true,
		buy: (save) => {
			save.wildcards += 1;
		},
	},
];

/** Spends the diamonds collected in the levels. */
export function showShop(save: SaveData): Promise<void> {
	return new Promise((resolve) => {
		const overlay = el("div", "overlay");
		const modal = el("div", "modal panel shop");

		const head = el("div", "modal__head");
		head.append(el("h2", "modal__title", "Tienda"));
		const wallet = el("div", "levels__wallet");
		const count = el("span", "levels__count", String(save.diamonds));
		wallet.append(image(itemFrames.diamond, "levels__icon", "diamantes"));
		wallet.append(count);
		head.append(wallet);
		modal.append(head);

		const body = el("div", "modal__body shop__body");

		const render = () => {
			body.replaceChildren();
			count.textContent = String(save.diamonds);

			for (const item of ITEMS) {
				const row = el("div", "shop__item");
				const info = el("div", "shop__info");
				info.append(el("div", "shop__name", item.name));
				info.append(el("div", "shop__description", item.description));

				const owned =
					item.name === "Vida extra"
						? `${save.livesBonus}/${Gameplay.MAX_LIVES_BONUS}`
						: `x${save.wildcards}`;
				info.append(el("div", "shop__owned", `Tienes: ${owned}`));

				const canBuy = item.available(save) && save.diamonds >= item.cost;
				const buy = button(`${item.cost} diamantes`, "", () => {
					save.diamonds -= item.cost;
					item.buy(save);
					writeSave(save);
					render();
				});
				buy.disabled = !canBuy;

				row.append(info, buy);
				body.append(row);
			}
		};

		render();
		modal.append(body);

		const actions = el("div", "modal__actions");
		actions.append(
			button("Cerrar", "", () => {
				overlay.remove();
				resolve();
			})
		);
		modal.append(actions);

		overlay.append(modal);
		uiRoot().append(overlay);
	});
}
