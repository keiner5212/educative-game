/**
 * The clothes the hero can wear. The jacket is a layer of its own, so the
 * shop only has to paint it with the colour of the outfit.
 */

export interface Outfit {
	id: string;
	name: string;
	description: string;
	/** The colour of the jacket. */
	color: number;
	/** The price in coins. */
	cost: number;
}

export const OUTFITS: Outfit[] = [
	{
		id: "real",
		name: "Chaqueta real",
		description: "La chaqueta del bosque, la primera que te puso el Conde.",
		color: 0x2f52e8,
		cost: 0,
	},
	{
		id: "hoja",
		name: "Chaqueta de hoja",
		description: "Verde de bosque, silenciosa como las hojas del suelo.",
		color: 0x3fae4a,
		cost: 12,
	},
	{
		id: "brasa",
		name: "Chaqueta de brasa",
		description: "Roja como la brasa de la torre.",
		color: 0xd94f4f,
		cost: 20,
	},
	{
		id: "sombra",
		name: "Chaqueta de sombra",
		description: "Violeta, del mismo color que el vestido de Angela.",
		color: 0x9a5cd4,
		cost: 28,
	},
	{
		id: "oro",
		name: "Chaqueta de oro",
		description: "Dorada. Ninguna puerta se cierra ante ella.",
		color: 0xf2c04a,
		cost: 36,
	},
	{
		id: "cristal",
		name: "Chaqueta de cristal",
		description: "Clara como el río, fría como la cripta.",
		color: 0xdfe9f5,
		cost: 44,
	},
	{
		id: "abismo",
		name: "Chaqueta del abismo",
		description: "Tinta profunda. Dicen que el Ojo la mira y se asusta.",
		color: 0x4a2f8a,
		cost: 52,
	},
];

export function outfitOf(id: string): Outfit {
	return OUTFITS.find((outfit) => outfit.id === id) ?? OUTFITS[0];
}
