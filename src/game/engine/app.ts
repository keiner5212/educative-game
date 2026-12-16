import { Application } from "pixi.js";
import { RendererType } from "pixi.js";

function pixelRatio(): number {
	const ratio = window.devicePixelRatio || 1;
	return ratio >= 1.5 ? 2 : 1;
}

/** Creates the renderer, preferring WebGPU and falling back to WebGL. */
export async function createApp(): Promise<Application> {
	const app = new Application();
	const forced = new URLSearchParams(window.location.search).get("renderer");

	await app.init({
		width: window.innerWidth,
		height: window.innerHeight,
		preference: forced === "webgl" ? "webgl" : "webgpu",
		antialias: false,
		autoDensity: true,
		resolution: pixelRatio(),
		powerPreference: "high-performance",
		background: 0x0b0812,
	});

	app.ticker.maxFPS = 0;

	// The level screen keeps the textures unused for a long time; letting the
	// collector free them forces an upload again that can come back black.
	app.renderer.gc.enabled = false;

	const canvas = app.canvas as HTMLCanvasElement;
	canvas.dataset.renderer =
		app.renderer.type === RendererType.WEBGPU ? "webgpu" : "webgl";

	const host = document.getElementById("game-root");
	if (!host) throw new Error("Missing #game-root element");
	host.replaceChildren(canvas);

	window.addEventListener("resize", () => {
		app.renderer.resize(window.innerWidth, window.innerHeight);
	});

	return app;
}
