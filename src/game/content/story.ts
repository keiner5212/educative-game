/**
 * Script of the game. Every line is shown in the visual novel dialog.
 * The portraits are the painted scene frames, not the in-game sprites.
 */

export type Portrait = "david" | "angela" | "conde" | "monster" | "none";

export interface StoryLine {
	speaker?: string;
	portrait?: Portrait;
	text: string;
}

export const prologue: StoryLine[] = [
	{
		speaker: "Narrador",
		portrait: "none",
		text: "En el reino de Enigma World, cada recuerdo vale más que el oro. Y hay quien roba recuerdos para no sentir los suyos.",
	},
	{
		speaker: "David",
		portrait: "david",
		text: "Todo lo que amo está en Enigma World. Angela... hoy vuelvo a casa contigo.",
	},
	{
		speaker: "Angela",
		portrait: "angela",
		text: "¡David! ¡El Conde Enigma...! ¡No dejes que me olvide de ti!",
	},
	{
		speaker: "Conde Enigma",
		portrait: "conde",
		text: "Qué tierno. Un leñador creyendo que el amor se atraviesa como un bosque. Ven, entonces. Mi castillo está abierto... para quien sepa responder.",
	},
	{
		speaker: "Narrador",
		portrait: "none",
		text: "Así empieza el camino de David: cinco puertas, cinco enigmas y un arco que jamás falla a quien piensa antes de disparar.",
	},
];

export const levelOneIntro: StoryLine[] = [
	{
		speaker: "Narrador",
		portrait: "none",
		text: "Bosque de los Enigmas. Aquí el suelo es firme, el aire huele a musgo y cada criatura hace la misma pregunta al que pasa.",
	},
	{
		speaker: "David",
		portrait: "david",
		text: "Si respondo bien, sigo. Si fallo... me juego una vida. Está bien. Tengo cuatro y una promesa.",
	},
];

export const levelOneOutro: StoryLine[] = [
	{
		speaker: "David",
		portrait: "david",
		text: "La gema del bosque. Dicen que abre el puente viejo... pero el puente está roto.",
	},
	{
		speaker: "Narrador",
		portrait: "none",
		text: "En el roble hueco, un arco de madera espera desde hace cien años. Y una flecha con nombre grabado: «piensa antes de soltar».",
	},
];

export const levelTwoIntro: StoryLine[] = [
	{
		speaker: "David",
		portrait: "david",
		text: "Un arco. Mantengo el tiro y veo la curva antes de soltar. Nunca había tenido tanta razón para apuntar.",
	},
	{
		speaker: "Narrador",
		portrait: "none",
		text: "Cruza el barranco. Dispara al blanco para levantar la puerta de piedra. Los huecos no perdonan: calcula el salto.",
	},
];

export const levelTwoOutro: StoryLine[] = [
	{
		speaker: "Conde Enigma",
		portrait: "conde",
		text: "Has abierto mi puerta con un arco de leñador. No está mal. Te cuento algo: yo también amé. Y también se me olvidó su voz.",
	},
	{
		speaker: "David",
		portrait: "david",
		text: "¡No hables de Angela! ¿Qué le has hecho?",
	},
	{
		speaker: "Conde Enigma",
		portrait: "conde",
		text: "Todavía nada. Por ahora solo le presto mis recuerdos. Los míos son más tranquilos.",
	},
];

export const levelThreeIntro: StoryLine[] = [
	{
		speaker: "Narrador",
		portrait: "none",
		text: "La cripta del Ojo. Las plataformas flotan sobre un pozo sin fondo y el Ojo Malvado vigila el mecanismo.",
	},
	{
		speaker: "David",
		portrait: "david",
		text: "Disparo al ojo... no, al botón. Si la puerta se cierra, la cripta se traga el pasillo.",
	},
];

export const levelThreeOutro: StoryLine[] = [
	{
		speaker: "Angela",
		portrait: "angela",
		text: "David... ya no recuerdo el color de tus ojos. Corre.",
	},
	{
		speaker: "David",
		portrait: "david",
		text: "Aguanta. Estoy a dos puertas.",
	},
];

export const levelFourIntro: StoryLine[] = [
	{
		speaker: "Conde Enigma",
		portrait: "conde",
		text: "Bienvenido a mi salón. Aquí no hay adivinanzas: aquí solo hay tres flechas y un viejo con prisa.",
	},
	{
		speaker: "David",
		portrait: "david",
		text: "Tres flechas. Tres recuerdos tuyos que voy a devolverte... aunque no quiera.",
	},
];

export const levelFourOutro: StoryLine[] = [
	{
		speaker: "Conde Enigma",
		portrait: "conde",
		text: "Ah... ya recuerdo su nombre. Y duele tanto como entonces. Toma. La llave de la torre. No vuelvas.",
	},
	{
		speaker: "David",
		portrait: "david",
		text: "Volveré. Pero con Angela, no con tu llave.",
	},
];

export const levelFiveIntro: StoryLine[] = [
	{
		speaker: "Narrador",
		portrait: "none",
		text: "La torre. Todo lo aprendido sirve aquí: monedas para el camino, flechas para los ojos, y una puerta que solo se abre desde dentro.",
	},
	{
		speaker: "David",
		portrait: "david",
		text: "Última puerta. Última pregunta. Y después, casa.",
	},
];

export const ending: StoryLine[] = [
	{
		speaker: "Angela",
		portrait: "angela",
		text: "David... ¿David? Llevaba tanto tiempo sin decir tu nombre.",
	},
	{
		speaker: "David",
		portrait: "david",
		text: "Ya no hace falta. Te lo digo yo todos los días.",
	},
	{
		speaker: "Conde Enigma",
		portrait: "conde",
		text: "Lleváosla. Y llevad también esto: el que roba recuerdos acaba sin ninguno propio. Volved por el bosque cuando queráis... la puerta ya no está encantada.",
	},
	{
		speaker: "Narrador",
		portrait: "none",
		text: "Cinco puertas, veinte enigmas y un arco de madera después, David volvió a casa con Angela. Y nadie volvió a olvidar nada.",
	},
];

export const gameOverLines: StoryLine[] = [
	{
		speaker: "Narrador",
		portrait: "none",
		text: "Las preguntas no se acaban, pero las vidas sí.",
	},
];
