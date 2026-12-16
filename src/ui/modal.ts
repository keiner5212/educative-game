import { button, el, uiRoot } from "./dom";

export interface ModalAction {
	label: string;
	variant?: string;
	value?: string;
}

export interface ModalOptions {
	title: string;
	body: HTMLElement | string;
	actions?: ModalAction[];
	closable?: boolean;
}

/** Generic modal. Resolves with the value of the chosen action. */
export function showModal(options: ModalOptions): Promise<string> {
	return new Promise((resolve) => {
		const overlay = el("div", "overlay");
		const modal = el("div", "modal panel");

		const head = el("div", "modal__head");
		head.append(el("h2", "modal__title", options.title));
		if (options.closable !== false) {
			const close = el("button", "modal__close", "x");
			close.type = "button";
			close.setAttribute("aria-label", "Cerrar");
			close.addEventListener("click", () => {
				overlay.remove();
				resolve("close");
			});
			head.append(close);
		}
		modal.append(head);

		const body = el("div", "modal__body");
		if (typeof options.body === "string") body.append(options.body);
		else body.append(options.body);
		modal.append(body);

		const footer = el("div", "modal__actions");
		for (const action of options.actions ?? [
			{ label: "Aceptar", variant: "" },
		]) {
			footer.append(
				button(action.label, action.variant ?? "button--ghost", () => {
					overlay.remove();
					resolve(action.value ?? action.label);
				})
			);
		}
		modal.append(footer);

		overlay.append(modal);
		uiRoot().append(overlay);
	});
}

export function showInfo(title: string, text: string): Promise<string> {
	return showModal({ title, body: text });
}

export function showConfirm(
	title: string,
	text: string,
	confirmLabel = "Aceptar",
	cancelLabel = "Cancelar"
): Promise<boolean> {
	return showModal({
		title,
		body: text,
		actions: [
			{ label: confirmLabel, variant: "", value: "ok" },
			{ label: cancelLabel, variant: "button--ghost", value: "cancel" },
		],
		closable: false,
	}).then((value) => value === "ok");
}

export function showCredits(): Promise<string> {
	return showModal({
		title: "Créditos",
		body:
			"Creado por A. Marcela Rodrigues y Lewys Moscote, estudiantes de primer semestre de Diseño Gráfico.\n\n" +
			"Con la colaboración de Keiner Alvarado, estudiante de octavo semestre de Ingeniería de Sistemas de la Unimagdalena.\n\n" +
			"A cargo de la docente Maria Consuelo. Pensamiento lógico, Areandina 2024-1.",
	});
}

export function showRules(): Promise<string> {
	return showModal({
		title: "Reglas",
		body:
			"Tienes cuatro vidas en cada nivel. Cada fallo cuesta una.\n\n" +
			"Si tocas a un enemigo te hará una pregunta de matemáticas, historia, geografía, ciencia, naturaleza o arte: elige una de las cuatro respuestas. Aciertas y sigues, fallas y pierdes una vida.\n\n" +
			"Salta sobre los enemigos para derrotarlos sin responder.\n\n" +
			"Cada nivel tiene tres estrellas escondidas. Con dos estrellas se abre el nivel siguiente.\n\n" +
			"Los diamantes se gastan en la tienda: una vida extra o un comodín que descarta dos respuestas falsas.\n\n" +
			"Las monedas se gastan en ropa: la chaqueta del héroe cambia de color según la que compres.\n\n" +
			"Las puertas de piedra se abren pisando el botón que hay sobre la plataforma.",
	});
}

export function showSettings(
	volume: number,
	musicEnabled: boolean,
	onChange: (volume: number, enabled: boolean) => void
): Promise<void> {
	return new Promise((resolve) => {
		const body = el("div");

		const row = el("div", "setting");
		const label = el("label", "setting__label", "Volumen de la música");
		const value = el("span", "setting__value", `${volume}%`);
		const range = el("input", "setting__range") as HTMLInputElement;
		range.type = "range";
		range.min = "0";
		range.max = "100";
		range.value = String(volume);
		range.disabled = !musicEnabled;

		range.addEventListener("input", () => {
			value.textContent = `${range.value}%`;
			onChange(Number(range.value), musicEnabled);
		});

		row.append(label, value, range);
		body.append(row);

		const toggle = el("div", "setting");
		toggle.append(el("label", "setting__label", "Música"));
		const toggleButton = button(
			musicEnabled ? "Encendida" : "Apagada",
			musicEnabled ? "button--green" : "button--ghost",
			() => {
				const enabled = !musicEnabled;
				onChange(volume, enabled);
				toggleButton.textContent = enabled ? "Encendida" : "Apagada";
				toggleButton.className = enabled
					? "button button--green"
					: "button button--ghost";
				range.disabled = !enabled;
			}
		);
		toggle.append(toggleButton);
		body.append(toggle);

		void showModal({
			title: "Ajustes",
			body,
			actions: [{ label: "Listo", variant: "" }],
			closable: true,
		}).then(() => resolve());
	});
}
