// Traduce el scroll en lo que hace la escena 3D.
import { SORTIJAS } from "./data.js";

export const N = SORTIJAS.length;
const VUELTA = Math.PI * 2;

// Poses de "tu sortija" en cada bloque con data-parada.
// x: lado (-1 izquierda, 1 derecha) · s: tamaño · rx, ry: giro
// f: etapa del taller (0 plano 3D, 1 cera, 2 fundida, 3 terminada)
export const POSES = [
  { x: -1, s: 1.05, rx: 0.3, ry: -0.5, f: 3 }, // hazla tuya
  { x: 1, s: 0.95, rx: 0.34, ry: 2.5, f: 0 }, // diseño 3D
  { x: 1, s: 0.95, rx: 0.26, ry: 3.3, f: 1 }, // cera
  { x: 1, s: 0.95, rx: 0.26, ry: 4.1, f: 2 }, // fundición
  { x: 1, s: 1, rx: 0.5, ry: VUELTA - 0.45, f: 3 }, // engaste
];

export const pose = { arrastre: 0, fijo: null };

let centros = [];
let rueda = { arriba: 0, alto: 1 };
export function medir() {
  const fijo = pose.fijo || 0;
  centros = [...document.querySelectorAll("[data-parada]")].map((el) => {
    const r = el.getBoundingClientRect();
    return r.top + window.scrollY + fijo + r.height / 2;
  });
  const v = document.querySelector("#vitrina").getBoundingClientRect();
  rueda = { arriba: v.top + window.scrollY + fijo, alto: v.height };
}

const limitar = (v) => Math.min(1, Math.max(0, v));
const suave = (t) => t * t * (3 - 2 * t);
const salida = { q: 0, u: 0, h: 1, m: 0, arma: 1, tuya: { ...POSES[0] } };

// Posición de scroll donde la sortija i queda al frente (-1 es la portada).
export function scrollDe(i) {
  return rueda.arriba + ((i + 1) / N) * (rueda.alto - window.innerHeight);
}

export function leer() {
  const y = pose.fijo ?? window.scrollY;
  const vh = window.innerHeight;
  // q va de 0 (portada) a N (última sortija).
  const q = limitar((y - rueda.arriba) / Math.max(1, rueda.alto - vh)) * N;
  salida.q = q;
  salida.h = 1 - suave(limitar(q / 0.85)); // 1 = portada con la rueda completa
  salida.u = Math.min(N - 1, Math.max(0, q - 1)); // sortija al frente
  salida.m = suave(limitar((y - (rueda.arriba + rueda.alto - vh)) / (vh * 0.9))); // 1 = ya salió la rueda

  if (centros.length > 1) {
    const c = y + vh / 2;
    let i = 0;
    while (i < centros.length - 2 && c > centros[i + 1]) i++;
    const t = suave(limitar(((c - centros[i]) / (centros[i + 1] - centros[i]) - 0.25) / 0.5));
    const a = POSES[i];
    const b = POSES[Math.min(i + 1, POSES.length - 1)];
    for (const k in a) salida.tuya[k] = a[k] + (b[k] - a[k]) * t;
    salida.arma = i === 0 ? 1 - t : 0; // 1 = el bloque "Hazla tuya" está en pantalla
  }
  return salida;
}
