export function el<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	className?: string,
	text?: string
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text !== undefined) node.textContent = text;
	return node;
}

export function mount(
	parent: HTMLElement,
	...children: Array<HTMLElement | string | null | undefined>
): void {
	for (const child of children) {
		if (child === null || child === undefined) continue;
		parent.append(child);
	}
}

export function clear(node: HTMLElement): void {
	while (node.firstChild) node.removeChild(node.firstChild);
}

export function button(
	label: string,
	variant: string,
	onClick: () => void
): HTMLButtonElement {
	const node = el("button", `button ${variant}`.trim(), label);
	node.type = "button";
	node.addEventListener("click", onClick);
	return node;
}

export function image(source: string, className: string, alt = ""): HTMLImageElement {
	const node = el("img", className);
	node.src = source;
	node.alt = alt;
	node.draggable = false;
	return node;
}

export function uiRoot(): HTMLElement {
	const root = document.getElementById("ui-root");
	if (!root) throw new Error("Missing #ui-root element");
	return root;
}

export function gameRoot(): HTMLElement {
	const root = document.getElementById("game-root");
	if (!root) throw new Error("Missing #game-root element");
	return root;
}
