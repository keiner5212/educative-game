/**
 * Script of the game. Every line is shown in the visual novel dialog, where
 * the characters stand in the scene facing the player.
 */

export type Character = "david" | "angela" | "conde" | "none";

export interface StoryLine {
	speaker?: string;
	character?: Character;
	text: string;
}

export const prologue: StoryLine[] = [
	{
		speaker: "Narrador",
		character: "none",
		text: "En el reino de Enigma World, cada recuerdo vale más que el oro. Y hay quien roba recuerdos para no sentir los suyos.",
	},
	{
		speaker: "David",
		character: "david",
		text: "Todo lo que amo está en Enigma World. Angela... hoy vuelvo a casa contigo.",
	},
	{
		speaker: "Angela",
		character: "angela",
		text: "¡David! ¡El Conde Enigma...! ¡No dejes que me olvide de ti!",
	},
	{
		speaker: "Conde Enigma",
		character: "conde",
		text: "Qué tierno. Un leñador creyendo que el amor se atraviesa como un bosque. Ven, entonces. Mi castillo está abierto... para quien sepa responder.",
	},
	{
		speaker: "Narrador",
		character: "none",
		text: "Así empieza el camino de David: cinco puertas, cinco enigmas y un Conde que cobra el peaje de cada respuesta.",
	},
];

export const ending: StoryLine[] = [
	{
		speaker: "Angela",
		character: "angela",
		text: "David... ¿David? Llevaba tanto tiempo sin decir tu nombre.",
	},
	{
		speaker: "David",
		character: "david",
		text: "Ya no hace falta. Te lo digo yo todos los días.",
	},
	{
		speaker: "Conde Enigma",
		character: "conde",
		text: "Lleváosla. Y llevad también esto: el que roba recuerdos acaba sin ninguno propio. Volved por el bosque cuando queráis... la puerta ya no está encantada.",
	},
	{
		speaker: "Narrador",
		character: "none",
		text: "Cinco puertas, veinte enigmas y un camino después, David volvió a casa con Angela. Y nadie volvió a olvidar nada.",
	},
];
