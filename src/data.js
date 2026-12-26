// Datos reales de la tienda, tomados del prototipo original.
export const WHATSAPP = "51946534888";
export const TELEFONO = "946 534 888";
export const MAPA =
  "https://www.google.com/maps/search/?api=1&query=Jr.%20Huallaga%20547%2C%20Lima%2C%20Per%C3%BA";

export const wa = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

export const TIPOS = [
  ["sortija", "Sortijas"],
  ["aros", "Aros de matrimonio"],
  ["cadena", "Cadenas"],
  ["pulsera", "Pulseras"],
];

export const METALES = [
  ["amarillo", "Oro amarillo"],
  ["blanco", "Oro blanco"],
  ["rosado", "Oro rosado"],
];

export const PIEDRAS = [
  ["diamante", "Diamante"],
  ["moissanita", "Moissanita"],
  ["esmeralda", "Esmeralda"],
  ["rubi", "Rubí"],
  ["zafiro", "Zafiro"],
];

export const TALLAS = [
  ["redonda", "Redonda"],
  ["ovalada", "Ovalada"],
  ["princesa", "Princesa"],
  ["esmeralda", "Esmeralda"],
  ["pera", "Pera"],
];

export const PIEZAS = [
  ["sortija", "Sortija de compromiso"],
  ["aros", "Par de aros de matrimonio"],
  ["cadena", "Cadena"],
  ["pulsera", "Pulsera"],
];

export const MODELOS = {
  sortija: [
    ["laterales", "Con laterales"],
    ["solitario", "Solitario"],
    ["halo", "Halo"],
    ["trilogia", "Trilogía"],
    ["torzal", "Aro trenzado"],
    ["bisel", "Bisel"],
  ],
  aros: [
    ["mediacana", "Media caña"],
    ["plano", "Plano"],
    ["canal", "Con canal"],
    ["brillantes", "Con piedras"],
    ["bicolor", "Dos oros"],
    ["martillado", "Martillado"],
  ],
  cadena: [
    ["cubana", "Cubana"],
    ["figaro", "Fígaro"],
    ["rolo", "Rolo"],
    ["cordon", "Cordón"],
    ["dije", "Con dije"],
  ],
  pulsera: [
    ["tenis", "Tenis"],
    ["eslabones", "Cubana"],
    ["rigida", "Rígida"],
    ["trenzada", "Trenzada"],
  ],
};

// Partes de la sortija que se nombran durante el despiece.
// "y" es la altura en pantalla (0 arriba, 1 abajo) donde queda cada parte al final del video.
// Ajustar estos cuatro números cuando exista el video definitivo.
export const PARTES = [
  { nombre: "La piedra", texto: "Diamante, moissanita, esmeralda, rubí o zafiro, en la talla que elijas.", y: 0.2 },
  { nombre: "Las garras", texto: "Sujetan la piedra. Se fijan a mano, una por una.", y: 0.4 },
  { nombre: "Los laterales", texto: "Piedras pequeñas que acompañan a la principal.", y: 0.58 },
  { nombre: "El aro", texto: "Oro de 18, 21 o 24 quilates, hecho a la medida de tu dedo.", y: 0.78 },
];

export const PASOS = [
  ["Diseño 3D", "Modelamos tu joya en 3D. La ves por todos lados antes de fabricarla."],
  ["Modelo en cera", "El diseño se convierte en una pieza de cera, del mismo tamaño y con los mismos detalles."],
  ["Fundición", "El oro líquido ocupa el lugar de la cera y toma su forma exacta."],
  ["Engaste", "Pulimos el metal y fijamos cada piedra en su lugar, garra por garra."],
];

export const ARREGLOS = [
  ["Reparaciones", "Piedras sueltas, garras gastadas o cadenas rotas."],
  ["Composturas", "Ajustes de talla y arreglos para volver a usar tu joya."],
  ["Enchapes", "Un nuevo baño para la pieza que perdió el color."],
];

// id (también nombre del archivo en public/img/catalogo), tipo, nombre, detalle, metal, quilates
export const JOYAS = [
  ["solitario-laterales", "sortija", "Solitario con laterales", "Diamante redondo, oro amarillo de 18k", "amarillo", 18],
  ["halo-zafiro", "sortija", "Halo con zafiro pera", "Zafiro y diamantes, oro blanco de 18k", "blanco", 18],
  ["trilogia-esmeralda", "sortija", "Trilogía con esmeralda", "Esmeralda y dos diamantes, oro amarillo de 18k", "amarillo", 18],
  ["solitario-ovalado", "sortija", "Solitario ovalado", "Diamante ovalado, oro blanco de 18k", "blanco", 18],
  ["trenzado-rosado", "sortija", "Aro trenzado", "Diamante redondo, oro rosado de 18k", "rosado", 18],
  ["bisel-rubi", "sortija", "Bisel con rubí", "Rubí ovalado, oro amarillo de 21k", "amarillo", 21],
  ["halo-princesa", "sortija", "Halo princesa", "Moissanita princesa y diamantes, oro blanco de 18k", "blanco", 18],
  ["solitario-esmeralda", "sortija", "Solitario talla esmeralda", "Diamante talla esmeralda, oro amarillo de 18k", "amarillo", 18],
  ["aros-media-cana", "aros", "Media caña", "Par en oro amarillo de 18k", "amarillo", 18],
  ["aros-dos-oros", "aros", "Dos oros", "Par en oro amarillo y blanco de 18k", "amarillo", 18],
  ["aros-piedras", "aros", "Con piedras", "Par con diamantes alrededor, oro amarillo de 18k", "amarillo", 18],
  ["aros-martillado", "aros", "Martillado", "Par en oro amarillo de 21k", "amarillo", 21],
  ["aros-canal", "aros", "Con canal", "Par en oro blanco de 18k", "blanco", 18],
  ["aros-plano", "aros", "Plano", "Par en oro rosado de 18k", "rosado", 18],
  ["cadena-cubana", "cadena", "Cadena cubana", "Oro amarillo de 18k", "amarillo", 18],
  ["dije-rubi", "cadena", "Dije con rubí pera", "Rubí y cadena fina, oro amarillo de 18k", "amarillo", 18],
  ["cadena-figaro", "cadena", "Cadena fígaro", "Oro amarillo de 18k", "amarillo", 18],
  ["cadena-cordon", "cadena", "Cadena cordón", "Oro amarillo de 21k", "amarillo", 21],
  ["cadena-rolo", "cadena", "Cadena rolo", "Oro blanco de 18k", "blanco", 18],
  ["pulsera-tenis", "pulsera", "Pulsera tenis", "Diamantes en todo el contorno, oro blanco de 18k", "blanco", 18],
  ["pulsera-cubana", "pulsera", "Pulsera cubana", "Oro amarillo de 18k", "amarillo", 18],
  ["pulsera-trenzada", "pulsera", "Pulsera trenzada", "Oro amarillo de 24k", "amarillo", 24],
  ["pulsera-rigida", "pulsera", "Pulsera rígida", "Oro rosado de 18k", "rosado", 18],
].map(([id, tipo, nombre, detalle, metal, quilates]) => ({ id, tipo, nombre, detalle, metal, quilates }));

export const etiqueta = (lista, clave) => lista.find(([k]) => k === clave)[1];

// Las ocho sortijas del catálogo, con el modelo 3D que le corresponde a cada una.
export const SORTIJAS = [
  ["solitario-laterales", "laterales", "diamante", "redonda"],
  ["halo-zafiro", "halo", "zafiro", "pera"],
  ["trilogia-esmeralda", "trilogia", "esmeralda", "esmeralda"],
  ["solitario-ovalado", "solitario", "diamante", "ovalada"],
  ["trenzado-rosado", "torzal", "diamante", "redonda"],
  ["bisel-rubi", "bisel", "rubi", "ovalada"],
  ["halo-princesa", "halo", "moissanita", "princesa"],
  ["solitario-esmeralda", "solitario", "diamante", "esmeralda"],
].map(([id, modelo, piedra, talla]) => {
  const j = JOYAS.find((x) => x.id === id);
  return { ...j, modelo, piedra, talla };
});
