/**
 * The riddles are the educational core. Each one belongs to a category, has
 * four options and one right answer, so the player never has to type it.
 */

export type RiddleCategory =
	| "matematicas"
	| "historia"
	| "geografia"
	| "ciencia"
	| "naturaleza"
	| "arte";

export interface Riddle {
	category: RiddleCategory;
	question: string;
	options: [string, string, string, string];
	answer: string;
	hint: string;
}

export const CATEGORY_NAMES: Record<RiddleCategory, string> = {
	matematicas: "Matemáticas",
	historia: "Historia",
	geografia: "Geografía",
	ciencia: "Ciencia",
	naturaleza: "Naturaleza",
	arte: "Arte y literatura",
};

export const riddles: Riddle[] = [
	// Matematicas
	{
		category: "matematicas",
		question: "¿Cuánto es 7 x 8?",
		options: ["54", "56", "58", "64"],
		answer: "56",
		hint: "Cuenta de siete en siete ocho veces.",
	},
	{
		category: "matematicas",
		question: "¿Cuál es la raíz cuadrada de 144?",
		options: ["11", "12", "13", "14"],
		answer: "12",
		hint: "Es el número que multiplicado por sí mismo da 144.",
	},
	{
		category: "matematicas",
		question: "¿Cuántos grados suman los ángulos de cualquier triángulo?",
		options: ["90", "180", "270", "360"],
		answer: "180",
		hint: "La mitad de una vuelta completa.",
	},
	{
		category: "matematicas",
		question: "Tengo 3 cajas con 4 lápices en cada una. ¿Cuántos lápices tengo?",
		options: ["7", "12", "16", "34"],
		answer: "12",
		hint: "Tres veces cuatro.",
	},
	{
		category: "matematicas",
		question: "¿Cuál es el único número primo que además es par?",
		options: ["0", "1", "2", "4"],
		answer: "2",
		hint: "Es el más pequeño de los números primos.",
	},
	{
		category: "matematicas",
		question: "¿Cuánto es el 25% de 200?",
		options: ["25", "40", "50", "75"],
		answer: "50",
		hint: "Un cuarto de doscientos.",
	},
	{
		category: "matematicas",
		question: "¿Cuánto es 3 + 3 x 3?",
		options: ["12", "18", "21", "36"],
		answer: "12",
		hint: "La multiplicación se hace primero.",
	},
	{
		category: "matematicas",
		question: "¿Cuántos lados tiene un hexágono?",
		options: ["5", "6", "7", "8"],
		answer: "6",
		hint: "Su nombre viene del griego 'hexa'.",
	},

	// Historia
	{
		category: "historia",
		question: "¿Quién pintó la Mona Lisa?",
		options: ["Leonardo da Vinci", "Miguel Ángel", "Rafael", "Pablo Picasso"],
		answer: "Leonardo da Vinci",
		hint: "También diseñó máquinas voladoras.",
	},
	{
		category: "historia",
		question: "¿En qué año llegó Cristóbal Colón a América?",
		options: ["1453", "1492", "1519", "1776"],
		answer: "1492",
		hint: "A finales del siglo XV.",
	},
	{
		category: "historia",
		question: "¿Quién fue el primer ser humano en pisar la Luna?",
		options: ["Yuri Gagarin", "Neil Armstrong", "Buzz Aldrin", "Michael Collins"],
		answer: "Neil Armstrong",
		hint: "Lo dijo al bajar: 'un paso pequeño para el hombre'.",
	},
	{
		category: "historia",
		question: "¿Qué civilización construyó las pirámides de Giza?",
		options: ["Los griegos", "Los romanos", "Los egipcios", "Los mayas"],
		answer: "Los egipcios",
		hint: "Vivían a orillas del Nilo.",
	},
	{
		category: "historia",
		question: "¿Quién escribió 'Don Quijote de la Mancha'?",
		options: [
			"Lope de Vega",
			"Miguel de Cervantes",
			"Federico García Lorca",
			"Gabriel García Márquez",
		],
		answer: "Miguel de Cervantes",
		hint: "Lo publicó en dos partes, en 1605 y en 1615.",
	},
	{
		category: "historia",
		question: "¿En qué año comenzó la Segunda Guerra Mundial?",
		options: ["1914", "1936", "1939", "1945"],
		answer: "1939",
		hint: "Terminó en 1945.",
	},
	{
		category: "historia",
		question: "¿Qué invento del siglo XV cambió para siempre la difusión del conocimiento?",
		options: ["La imprenta", "El telégrafo", "La máquina de vapor", "Internet"],
		answer: "La imprenta",
		hint: "Gutenberg la perfeccionó en Maguncia.",
	},
	{
		category: "historia",
		question: "¿Qué muro dividió una ciudad alemana desde 1961 hasta 1989?",
		options: [
			"El muro de Londres",
			"El muro de Berlín",
			"El muro de Hamburgo",
			"El muro de Viena",
		],
		answer: "El muro de Berlín",
		hint: "Cayó en noviembre de 1989.",
	},

	// Geografia
	{
		category: "geografia",
		question: "¿Cuál es el río más caudaloso del mundo?",
		options: ["El Nilo", "El Amazonas", "El Misisipi", "El Danubio"],
		answer: "El Amazonas",
		hint: "Está en Sudamérica.",
	},
	{
		category: "geografia",
		question: "¿Cuál es la montaña más alta del mundo?",
		options: ["El K2", "El Everest", "El Aconcagua", "El Kilimanjaro"],
		answer: "El Everest",
		hint: "Está en la cordillera del Himalaya.",
	},
	{
		category: "geografia",
		question: "¿En qué continente está el desierto del Sahara?",
		options: ["Asia", "África", "América", "Oceanía"],
		answer: "África",
		hint: "Es el desierto cálido más grande del mundo.",
	},
	{
		category: "geografia",
		question: "¿Cuál es el océano más grande del planeta?",
		options: ["El Atlántico", "El Índico", "El Pacífico", "El Ártico"],
		answer: "El Pacífico",
		hint: "Baña las costas de América y de Asia.",
	},
	{
		category: "geografia",
		question: "¿Cuál es la capital de Francia?",
		options: ["Roma", "París", "Madrid", "Berlín"],
		answer: "París",
		hint: "La ciudad de la torre Eiffel.",
	},
	{
		category: "geografia",
		question: "¿Qué país tiene forma de bota?",
		options: ["Grecia", "Italia", "España", "Portugal"],
		answer: "Italia",
		hint: "Su capital es Roma.",
	},
	{
		category: "geografia",
		question: "¿Cuál es el país más grande del mundo por superficie?",
		options: ["Canadá", "China", "Estados Unidos", "Rusia"],
		answer: "Rusia",
		hint: "Ocupa parte de Europa y de Asia.",
	},
	{
		category: "geografia",
		question: "¿Qué cordillera recorre el oeste de América del Sur?",
		options: ["Los Andes", "Los Alpes", "El Himalaya", "Las Rocosas"],
		answer: "Los Andes",
		hint: "Pasa por Colombia, Ecuador, Perú, Bolivia y Chile.",
	},

	// Ciencia
	{
		category: "ciencia",
		question: "¿Cuál es el planeta más cercano al Sol?",
		options: ["Venus", "Mercurio", "Marte", "La Tierra"],
		answer: "Mercurio",
		hint: "Es también el más pequeño del sistema solar.",
	},
	{
		category: "ciencia",
		question: "¿Qué gas toman las plantas para hacer la fotosíntesis?",
		options: ["Oxígeno", "Dióxido de carbono", "Nitrógeno", "Hidrógeno"],
		answer: "Dióxido de carbono",
		hint: "Es el gas que expulsamos al respirar.",
	},
	{
		category: "ciencia",
		question: "¿Cuál es el elemento químico más abundante en el universo?",
		options: ["Oxígeno", "Carbono", "Hidrógeno", "Hierro"],
		answer: "Hidrógeno",
		hint: "Es el primero de la tabla periódica.",
	},
	{
		category: "ciencia",
		question: "¿A qué temperatura hierve el agua a nivel del mar?",
		options: ["0 °C", "50 °C", "100 °C", "212 °C"],
		answer: "100 °C",
		hint: "La misma escala en la que se congela a cero.",
	},
	{
		category: "ciencia",
		question: "¿Cuántos huesos tiene el cuerpo humano adulto?",
		options: ["106", "206", "306", "406"],
		answer: "206",
		hint: "Los bebés tienen más, y se fusionan al crecer.",
	},
	{
		category: "ciencia",
		question: "¿Cuál es la fórmula química del agua?",
		options: ["CO2", "H2O", "O2", "NaCl"],
		answer: "H2O",
		hint: "Dos átomos de hidrógeno y uno de oxígeno.",
	},
	{
		category: "ciencia",
		question: "¿Qué fuerza mantiene a los planetas en órbita alrededor del Sol?",
		options: ["El magnetismo", "La gravedad", "El viento solar", "La fricción"],
		answer: "La gravedad",
		hint: "Es la misma que hace caer una manzana.",
	},
	{
		category: "ciencia",
		question: "¿Qué metal es líquido a temperatura ambiente?",
		options: ["El hierro", "El mercurio", "El cobre", "El aluminio"],
		answer: "El mercurio",
		hint: "Su símbolo químico es Hg.",
	},

	// Naturaleza
	{
		category: "naturaleza",
		question: "¿Cuál es el animal terrestre más rápido?",
		options: ["El león", "El guepardo", "El avestruz", "El canguro"],
		answer: "El guepardo",
		hint: "Corre a más de 100 km por hora.",
	},
	{
		category: "naturaleza",
		question: "¿Cuál es el animal más grande que ha existido?",
		options: [
			"El elefante africano",
			"La ballena azul",
			"El tiburón ballena",
			"El Argentinosaurus",
		],
		answer: "La ballena azul",
		hint: "Vive en el océano.",
	},
	{
		category: "naturaleza",
		question: "¿Qué animal cambia de color para camuflarse?",
		options: ["El camaleón", "El pulpo", "La rana", "El pavo real"],
		answer: "El camaleón",
		hint: "También mueve los ojos por separado.",
	},
	{
		category: "naturaleza",
		question: "¿Cuál es el ave que no vuela y vive en la Antártida?",
		options: ["El avestruz", "El pingüino", "El kiwi", "El cormorán"],
		answer: "El pingüino",
		hint: "Camina erguido y nada muy bien.",
	},
	{
		category: "naturaleza",
		question: "¿Cuántas patas tiene un insecto?",
		options: ["4", "6", "8", "10"],
		answer: "6",
		hint: "Las arañas tienen ocho y no son insectos.",
	},
	{
		category: "naturaleza",
		question: "¿De qué se alimenta el koala?",
		options: [
			"De hojas de eucalipto",
			"De pescado",
			"De frutas",
			"De insectos",
		],
		answer: "De hojas de eucalipto",
		hint: "Duerme casi veinte horas al día.",
	},
	{
		category: "naturaleza",
		question: "¿Qué insecto produce la miel?",
		options: ["La avispa", "La abeja", "El abejorro", "La hormiga"],
		answer: "La abeja",
		hint: "Vive en colmenas.",
	},
	{
		category: "naturaleza",
		question: "¿Cómo se llama el proceso por el que las plantas fabrican su alimento?",
		options: ["La fotosíntesis", "La respiración", "La fermentación", "La mitosis"],
		answer: "La fotosíntesis",
		hint: "Usan la luz del sol.",
	},

	// Arte y literatura
	{
		category: "arte",
		question: "¿Quién pintó 'La noche estrellada'?",
		options: ["Claude Monet", "Vincent van Gogh", "Salvador Dalí", "Pablo Picasso"],
		answer: "Vincent van Gogh",
		hint: "También pintó muchos girasoles.",
	},
	{
		category: "arte",
		question: "¿Quién escribió 'Romeo y Julieta'?",
		options: ["William Shakespeare", "Charles Dickens", "Homero", "Dante Alighieri"],
		answer: "William Shakespeare",
		hint: "Es el mismo autor de Hamlet.",
	},
	{
		category: "arte",
		question: "¿Quién compuso la Novena Sinfonía?",
		options: [
			"Wolfgang Amadeus Mozart",
			"Ludwig van Beethoven",
			"Johann Sebastian Bach",
			"Frédéric Chopin",
		],
		answer: "Ludwig van Beethoven",
		hint: "Su último movimiento es el himno de la Alegría.",
	},
	{
		category: "arte",
		question: "¿Qué autor colombiano escribió 'Cien años de soledad'?",
		options: [
			"Jorge Luis Borges",
			"Gabriel García Márquez",
			"Mario Vargas Llosa",
			"Isabel Allende",
		],
		answer: "Gabriel García Márquez",
		hint: "Nació en Aracataca, Magdalena.",
	},
	{
		category: "arte",
		question: "¿Quién pintó el techo de la Capilla Sixtina?",
		options: ["Miguel Ángel", "Leonardo da Vinci", "Rafael", "Botticelli"],
		answer: "Miguel Ángel",
		hint: "También esculpió el David.",
	},
	{
		category: "arte",
		question: "¿Qué instrumento tiene 88 teclas?",
		options: ["El órgano", "El piano", "El acordeón", "El clavecín"],
		answer: "El piano",
		hint: "Tiene teclas blancas y negras.",
	},
	{
		category: "arte",
		question: "¿Quién escribió 'La Odisea'?",
		options: ["Homero", "Virgilio", "Sófocles", "Ovidio"],
		answer: "Homero",
		hint: "También se le atribuye la Ilíada.",
	},
	{
		category: "arte",
		question: "¿De qué color pintó Van Gogh sus famosos girasoles?",
		options: ["Azules", "Amarillos", "Rojos", "Verdes"],
		answer: "Amarillos",
		hint: "Los pintó en Arlés, en el sur de Francia.",
	},
];

/** Picks a random riddle that is not in the excluded list. */
export function randomRiddle(excluding: readonly Riddle[] = []): Riddle {
	const available = riddles.filter((riddle) => !excluding.includes(riddle));
	const pool = available.length > 0 ? available : riddles;
	return pool[Math.floor(Math.random() * pool.length)];
}

/** The four options in a random order, so the answer is not always first. */
export function shuffledOptions(riddle: Riddle): string[] {
	const options = [...riddle.options];
	for (let index = options.length - 1; index > 0; index--) {
		const swap = Math.floor(Math.random() * (index + 1));
		[options[index], options[swap]] = [options[swap], options[index]];
	}
	return options;
}
