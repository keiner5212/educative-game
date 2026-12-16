import "./styles/base.css";
import "./styles/ui.css";

import { musicEnabled, playMusic, setMusicEnabled, setVolume, storedVolume } from "./game/audio";
import { startGame } from "./game/scenes/game";
import { showMenu } from "./ui/menu";
import { showCredits, showInfo, showRules, showSettings } from "./ui/modal";

let removeMenu: (() => void) | null = null;

function openMenu(): void {
	removeMenu?.();
	removeMenu = showMenu({
		onPlay: () => {
			removeMenu?.();
			removeMenu = null;
			void startGame().then(() => openMenu());
		},
		onSettings: () => {
			void showSettings(storedVolume(), musicEnabled(), (volume, enabled) => {
				setVolume(volume);
				setMusicEnabled(enabled);
			});
		},
		onRules: () => void showRules(),
		onCredits: () => void showCredits(),
	});
}

function firstRun(): void {
	void showInfo(
		"Enigma World",
		"Un juego educativo de adivinanzas, plataformas y acertijos. " +
			"Se juega con teclado en el navegador. ¿Empezamos?"
	).then(() => {
		localStorage.setItem("accepted", "true");
		playMusic();
		openMenu();
	});
}

/**
 * The interface is only built once the typeface is ready, so the player never
 * sees a fallback font appear and then change.
 */
async function fontsReady(): Promise<void> {
	if (!document.fonts) return;
	const faces = ["400", "600", "700"].map((weight) => `${weight} 18px "Pixelify Sans"`);
	await Promise.race([
		Promise.all(faces.map((face) => document.fonts.load(face, "Enigma World"))),
		new Promise((resolve) => setTimeout(resolve, 2500)),
	]);
}

async function boot(): Promise<void> {
	await fontsReady();
	document.getElementById("boot")?.remove();

	if (localStorage.getItem("accepted") === "true") {
		playMusic();
		openMenu();
	} else {
		firstRun();
	}

	if (import.meta.env.DEV && location.hash.startsWith("#play")) {
		removeMenu?.();
		removeMenu = null;
		void startGame().then(() => openMenu());
	}

	if (import.meta.env.DEV && location.hash.length > 1) {
		void import("./dev-autopilot").then((module) => module.autopilot());
	}
}

void boot();
