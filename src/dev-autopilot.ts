/**
 * Development helper: opens the screens without playing, so they can be
 * reviewed quickly. Loaded only when the dev server runs with a #play, #shop,
 * #riddle or #result hash; the production bundle never includes it.
 */

import { askRiddle } from "./ui/riddle";
import { showResult } from "./ui/result";
import { showSettings } from "./ui/modal";
import { showShop } from "./ui/shop";
import { levels } from "./game/content/levels";
import { riddles } from "./game/content/riddles";
import { musicEnabled, storedVolume } from "./game/audio";
import { loadSave } from "./game/save";

export function autopilot(): void {
	const mode = location.hash.slice(1);

	if (mode === "shop") {
		window.setTimeout(() => void showShop(loadSave()), 1200);
		return;
	}

	if (mode === "settings") {
		window.setTimeout(
			() => void showSettings(storedVolume(), musicEnabled(), () => undefined),
			1200
		);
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
	if (!mode.startsWith("play")) return;

	if (mode === "play-space") {
		// Sends the space bar to check that the dialogs can be skipped.
		window.setInterval(() => {
			window.dispatchEvent(
				new KeyboardEvent("keydown", {
					key: " ",
					bubbles: true,
					cancelable: true,
				})
			);
		}, 900);
	}

	if (mode === "play-walk" || mode.startsWith("play-walk-")) {
		// Holds the right key so the hero walks to the far end of the level.
		const walk = () => {
			window.dispatchEvent(
				new KeyboardEvent("keydown", { key: "d", bubbles: true })
			);
		};
		window.setTimeout(walk, 2500);
		window.setInterval(walk, 500);
	}

	if (mode.includes("shoot")) {
		// Charges the bow so the trajectory preview shows the arc.
		const shoot = () => {
			window.dispatchEvent(
				new KeyboardEvent("keydown", { key: "k", bubbles: true })
			);
		};
		window.setTimeout(shoot, 2500);
		window.setInterval(shoot, 500);
	}

	if (mode === "play-jump") {
		// Presses and releases the jump key to check the height of the jump.
		const press = () => {
			window.dispatchEvent(
				new KeyboardEvent("keydown", { key: " ", bubbles: true })
			);
		};
		const release = () => {
			window.dispatchEvent(
				new KeyboardEvent("keyup", { key: " ", bubbles: true })
			);
		};
		window.setTimeout(() => {
			press();
			window.setTimeout(release, 400);
		}, 3000);
		window.setTimeout(() => {
			press();
			window.setTimeout(release, 30);
		}, 6000);
	}

	if (mode.includes("probe") || mode.includes("jump") || mode.includes("shoot")) {
		const probe = document.createElement("pre");
		probe.style.cssText =
			"position:fixed;right:8px;bottom:8px;z-index:99;margin:0;padding:6px;background:#000c;color:#0f0;font:12px monospace;pointer-events:none";
		document.body.append(probe);

		const seen = new Set<string>();
		let peak = 0;
		let ground = 0;
		let wasGrounded = true;
		const peaks: number[] = [];
		window.setInterval(() => {
			const level = (window as unknown as { __level?: ProbeLevel }).__level;
			const player = level?.player;
			if (!player) {
				probe.textContent = "no level";
				return;
			}
			if (ground === 0) ground = player.y;
			peak = Math.max(peak, ground - player.y);
			if (wasGrounded && !player.grounded) {
				peaks.push(Number(peak.toFixed(1)));
				peak = 0;
			}
			wasGrounded = player.grounded;
			const line = [
				`state=${player.state}`,
				`tex=${player.sprite.texture.label?.split("/").pop() ?? "?"}`,
				`vx=${player.velocityX.toFixed(1)} vy=${player.velocityY.toFixed(1)}`,
				`grounded=${player.grounded} y=${player.y.toFixed(1)}`,
				`peak=${peak.toFixed(1)}`,
				`bow=${player.isCharging} charge=${player.charge.toFixed(2)}`,
			].join(" ");
			seen.add(line);
			probe.textContent = `peaks: ${peaks.join(", ")}\n${[...seen].slice(-4).join("\n")}`;
		}, 60);
	}

	const wanted = Number(mode.match(/(\d+)$/)?.[1] ?? 1);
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

interface ProbeLevel {
	player: {
		state: string;
		velocityX: number;
		velocityY: number;
		grounded: boolean;
		y: number;
		isCharging: boolean;
		charge: number;
		sprite: { texture: { label?: string } };
	};
}
