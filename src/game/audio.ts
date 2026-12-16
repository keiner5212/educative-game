import { sound } from "@pixi/sound";
import { audio } from "./engine/assets";

sound.add("music", audio.music);
sound.add("jump", audio.jump);
sound.add("player-death", audio.playerDeath);
sound.add("enemy-death", audio.enemyDeath);

const MUSIC_KEY = "music";
const VOLUME_KEY = "volume";

// The library suspends the audio on its own when the window loses the focus,
// and that left the music piled up in more than one instance.
sound.disableAutoPause = true;

let pausedByBlur = false;

export function musicEnabled(): boolean {
	return localStorage.getItem(MUSIC_KEY) !== "false";
}

export function storedVolume(): number {
	const stored = Number(localStorage.getItem(VOLUME_KEY));
	return Number.isFinite(stored) && stored > 0 ? stored : 40;
}

/** Starts the music only when it is not already playing. */
export function playMusic(): void {
	if (!musicEnabled()) return;
	if (sound.find("music")?.isPlaying) return;

	sound.play("music", { loop: true, singleInstance: true });
	sound.volume("music", storedVolume() / 100);
}

export function stopMusic(): void {
	sound.stop("music");
}

export function setVolume(volume: number): void {
	localStorage.setItem(VOLUME_KEY, String(volume));
	sound.volume("music", volume / 100);
}

export function setMusicEnabled(enabled: boolean): void {
	localStorage.setItem(MUSIC_KEY, String(enabled));
	if (enabled) playMusic();
	else stopMusic();
}

export function playSound(name: "jump" | "player-death" | "enemy-death"): void {
	sound.play(name);
}

window.addEventListener("blur", () => {
	pausedByBlur = sound.find("music")?.isPlaying ?? false;
	sound.pause("music");
});

window.addEventListener("focus", () => {
	if (!pausedByBlur) return;
	pausedByBlur = false;
	if (musicEnabled()) sound.resume("music");
});
