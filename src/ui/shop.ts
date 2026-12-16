import { button, el, image, uiRoot } from "./dom";
import { itemFrames, playerFrames, playerShirtFrames } from "../game/engine/assets";
import { Gameplay } from "../game/engine/tuning";
import { OUTFITS, type Outfit } from "../game/content/outfits";
import { writeSave, type SaveData } from "../game/save";

interface ShopItem {
	name: string;
	description: string;
	cost: number;
	available: (save: SaveData) => boolean;
	buy: (save: SaveData) => void;
}

const UPGRADES: ShopItem[] = [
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

/** The hero with the jacket of the outfit painted over the body. */
function outfitPreview(outfit: Outfit): HTMLElement {
	const preview = el("div", "shop__preview");
	preview.append(image(playerFrames.idle[0], "shop__sprite", "David"));

	const jacket = el("div", "shop__jacket");
	const colour = `#${outfit.color.toString(16).padStart(6, "0")}`;
	jacket.style.background = colour;
	jacket.style.setProperty("mask-image", `url(${playerShirtFrames.idle[0]})`);
	jacket.style.setProperty("-webkit-mask-image", `url(${playerShirtFrames.idle[0]})`);
	preview.append(jacket);

	return preview;
}

/** The shop: the clothes are paid with coins, the upgrades with diamonds. */
export function showShop(save: SaveData): Promise<void> {
	return new Promise((resolve) => {
		const overlay = el("div", "overlay");
		const modal = el("div", "modal panel shop");

		const head = el("div", "modal__head");
		head.append(el("h2", "modal__title", "Tienda"));

		const wallet = el("div", "levels__wallet");
		const coins = el("span", "levels__count", String(save.coins));
		wallet.append(image(itemFrames.coin[0], "levels__icon", "monedas"));
		wallet.append(coins);
		const diamonds = el("span", "levels__count", String(save.diamonds));
		wallet.append(image(itemFrames.diamond, "levels__icon", "diamantes"));
		wallet.append(diamonds);
		head.append(wallet);
		modal.append(head);

		const body = el("div", "modal__body shop__body");

		const render = () => {
			body.replaceChildren();
			coins.textContent = String(save.coins);
			diamonds.textContent = String(save.diamonds);

			const clothes = el("div", "shop__group");
			clothes.append(el("h3", "shop__group-title", "Ropa del camino"));
			for (const outfit of OUTFITS) {
				const wearing = save.outfit === outfit.id;
				const row = el("div", "shop__item shop__item--outfit");
				row.append(outfitPreview(outfit));

				const info = el("div", "shop__info");
				info.append(el("div", "shop__name", outfit.name));
				info.append(el("div", "shop__description", outfit.description));

				const buy = button(
					wearing ? "Puesta" : `${outfit.cost} monedas`,
					"",
					() => {
						save.coins -= outfit.cost;
						save.outfit = outfit.id;
						writeSave(save);
						render();
					}
				);
				buy.disabled = wearing || save.coins < outfit.cost;

				row.append(info, buy);
				clothes.append(row);
			}
			body.append(clothes);

			const upgrades = el("div", "shop__group");
			upgrades.append(el("h3", "shop__group-title", "Mejoras"));
			for (const item of UPGRADES) {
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
				upgrades.append(row);
			}
			body.append(upgrades);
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
