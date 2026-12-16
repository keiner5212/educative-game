import { clear, el, image, uiRoot } from "./dom";
import { itemFrames } from "../game/engine/assets";

export class Hud {
	private readonly root = el("div", "hud");
	private readonly hearts = el("div", "hud__hearts");
	private readonly stars = el("div", "hud__stars");
	private readonly coins = el("span", "hud__count", "0");
	private readonly diamonds = el("span", "hud__count", "0");
	private readonly level = el("div", "hud__level panel");
	private readonly hint = el("div", "hud__panel panel");
	private readonly hintText: HTMLElement;

	constructor() {
		const left = el("div", "hud__group");
		const lives = el("div", "hud__panel panel");
		lives.append(this.hearts);
		left.append(lives);

		const starPanel = el("div", "hud__panel panel");
		starPanel.append(this.stars);
		left.append(starPanel);

		const coinPanel = el("div", "hud__panel panel");
		coinPanel.append(image(itemFrames.coin[0], "hud__coin", "monedas"));
		coinPanel.append(this.coins);
		left.append(coinPanel);

		const diamondPanel = el("div", "hud__panel panel");
		diamondPanel.append(image(itemFrames.diamond, "hud__coin", "diamantes"));
		diamondPanel.append(this.diamonds);
		left.append(diamondPanel);

		const right = el("div", "hud__group hud__group--right");
		const hintText = el("span", "hud__hint");
		this.hint.append(hintText);
		right.append(this.hint);

		this.root.append(left, this.level, right);
		uiRoot().append(this.root);

		this.hintText = hintText;
	}

	setLives(lives: number, max: number): void {
		clear(this.hearts);
		for (let index = 0; index < max; index++) {
			this.hearts.append(
				image(
					index < lives ? itemFrames.heartFull : itemFrames.heartEmpty,
					"hud__heart",
					index < lives ? "vida" : "vida perdida"
				)
			);
		}
	}

	setStars(collected: number, total: number): void {
		clear(this.stars);
		for (let index = 0; index < total; index++) {
			this.stars.append(
				image(
					itemFrames.star,
					`hud__star${index < collected ? "" : " hud__star--empty"}`,
					index < collected ? "estrella" : "estrella vacia"
				)
			);
		}
	}

	setCoins(coins: number): void {
		this.coins.textContent = String(coins);
	}

	setDiamonds(diamonds: number): void {
		this.diamonds.textContent = String(diamonds);
	}

	setLevel(name: string, subtitle: string): void {
		this.level.textContent = `${subtitle} · ${name}`;
	}

	setHint(text: string): void {
		this.hintText.textContent = text;
	}

	destroy(): void {
		this.root.remove();
	}
}
