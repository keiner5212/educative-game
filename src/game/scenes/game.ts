import type { Application } from "pixi.js";
import { everyAsset } from "../engine/assets";
import { loadTextures } from "../engine/animation";
import { createApp } from "../engine/app";
import { levels } from "../content/levels";
import type { LevelDefinition } from "../content/levels";
import { ending, prologue } from "../content/story";
import { outfitOf } from "../content/outfits";
import { LevelRunner } from "./level";
import { askName, story } from "../../ui/dialog";
import { showLevelSelect } from "../../ui/levels";
import { showResult } from "../../ui/result";
import { showShop } from "../../ui/shop";
import { el, uiRoot } from "../../ui/dom";
import { playMusic } from "../audio";
import { isUnlocked, loadSave, recordRun, writeSave, type SaveData } from "../save";

interface Loader {
	finish(): void;
}

function showLoader(): Loader {
	const loader = el("div", "loader");
	const inner = el("div", "loader__inner");
	const title = el("div", "panel__title", "Cargando Enigma World");
	const bar = el("div", "loader__bar");
	const fill = el("div", "loader__fill");
	bar.append(fill);
	inner.append(title, bar);
	loader.append(inner);
	uiRoot().append(loader);

	return {
		finish: () => loader.remove(),
	};
}

export async function startGame(): Promise<void> {
	const loader = showLoader();

	await loadTextures(everyAsset, (ratio) => {
		const fill = document.querySelector<HTMLElement>(".loader__fill");
		if (fill) fill.style.width = `${Math.round(ratio * 100)}%`;
	});

	const app = await createApp();
	loader.finish();
	playMusic();

	const save = loadSave();
	if (!save.hero) {
		save.hero = await askName();
		writeSave(save);
	}

	if (!save.seenIntro) {
		await story(prologue, save.hero, { outfit: outfitOf(save.outfit) });
		save.seenIntro = true;
		writeSave(save);
	}

	await playLevels(app, save);
	app.destroy(true);
}

async function playLevels(app: Application, save: SaveData): Promise<void> {
	const last = levels[levels.length - 1];

	for (;;) {
		const picked = await showLevelSelect({
			levels,
			save,
			onShop: () => showShop(save),
		});
		if (!picked) return;

		let current: LevelDefinition | null = picked;
		while (current) {
			const level: LevelDefinition = current;
			const run = await new LevelRunner(app, level, save).run();

			if (run.status === "retry") continue;
			if (run.status === "quit") break;

			save.diamonds += run.diamonds;
			save.coins += run.coins;
			const newStars = recordRun(save, level.id, run.stars);
			writeSave(save);

			const next: LevelDefinition | undefined = levels.find(
				(entry) => entry.id === level.id + 1
			);
			const choice = await showResult(
				{
					level,
					stars: run.stars,
					diamonds: run.diamonds,
					coins: run.coins,
					newStars,
				},
				next ? isUnlocked(save, next.id) : false
			);

			if (choice === "retry") continue;
			current = choice === "next" && next ? next : null;
		}

		if (save.stars[last.id] && !save.seenEnding) {
			save.seenEnding = true;
			writeSave(save);
			await story(ending, save.hero, { outfit: outfitOf(save.outfit) });
		}
	}
}

export type { Application };
