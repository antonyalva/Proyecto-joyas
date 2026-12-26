// Sortijas generadas por código: seis modelos y cinco tallas de piedra.
// Cada sortija sale como tres mallas: metal, piedra central y piedras pequeñas.
// Cuando el cliente entregue sus modelos 3D, este archivo es el que se reemplaza.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const R_ARO = 1.06; // la unidad es el radio interior del dedo
const TUBO = 0.085;
const Y = 1.52; // altura del filetín de la piedra central
const R = 0.34; // radio de la piedra central

const PERFIL = [[0, -0.86], [1, 0], [1, 0.05], [0.58, 0.34], [0, 0.34]].map(([x, y]) => new THREE.Vector2(x, y));
const PERFIL_COPA = [[0.16, -0.8], [1.07, -0.03], [1.07, 0.08]].map(([x, y]) => new THREE.Vector2(x, y));

const FORMAS = {
  redonda: {
    lados: 16, sx: 1, sz: 1, tam: 1,
    garras: [0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      return [Math.sin(a), Math.cos(a)];
    }),
  },
  ovalada: { lados: 16, sx: 1.34, sz: 0.94, tam: 0.9, gira: true, garras: [[0.94, 0.67], [-0.94, 0.67], [0.94, -0.67], [-0.94, -0.67]] },
  princesa: { lados: 4, fase: Math.PI / 4, sx: 1.2, sz: 1.2, tam: 0.95, garras: [[0.85, 0.85], [-0.85, 0.85], [0.85, -0.85], [-0.85, -0.85]] },
  esmeralda: { lados: 8, fase: Math.PI / 8, sx: 1.36, sz: 0.92, tam: 0.9, gira: true, garras: [[0.89, 0.6], [-0.89, 0.6], [0.89, -0.6], [-0.89, -0.6]] },
  pera: { lados: 16, sx: 1, sz: 1, tam: 0.88, gira: true, pera: true, garras: [[1.26, 0], [0.5, 0.63], [0.5, -0.63], [-0.76, 0.84], [-0.76, -0.84]] },
};
const REDONDA_4 = { ...FORMAS.redonda, garras: [[0.71, 0.71], [-0.71, 0.71], [0.71, -0.71], [-0.71, -0.71]] };

// Deforma un punto (x, z) del contorno según la talla.
function forma2d(f, radio, x, z) {
  x *= radio * f.sx;
  z *= radio * f.sz;
  if (f.pera) {
    if (x > 0) {
      z *= 1 - 0.75 * Math.pow(x / radio, 1.3);
      x *= 1.5;
    }
    x -= 0.25 * radio;
  }
  return [x, z];
}

function torno(perfil, f, radio, lados) {
  const g = new THREE.LatheGeometry(perfil, lados, f.fase || 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, z] = forma2d(f, radio, p.getX(i), p.getZ(i));
    p.setXYZ(i, x, p.getY(i) * radio, z);
  }
  g.computeVertexNormals();
  return g;
}

// Puntos repartidos a distancia pareja sobre el contorno de la piedra, empujados hacia afuera.
function contorno(f, radio, fuera, paso) {
  const n = 96;
  const poli = [];
  for (let i = 0; i < f.lados; i++) {
    const a = (f.fase || 0) + (i / f.lados) * Math.PI * 2;
    const b = (f.fase || 0) + ((i + 1) / f.lados) * Math.PI * 2;
    const tramos = Math.ceil(n / f.lados);
    for (let k = 0; k < tramos; k++) {
      const t = k / tramos;
      const x = Math.sin(a) + (Math.sin(b) - Math.sin(a)) * t;
      const z = Math.cos(a) + (Math.cos(b) - Math.cos(a)) * t;
      poli.push(forma2d(f, radio, x, z));
    }
  }
  const cx = poli.reduce((s, p) => s + p[0], 0) / poli.length;
  const cz = poli.reduce((s, p) => s + p[1], 0) / poli.length;
  const afuera = poli.map(([x, z], i) => {
    const [ax, az] = poli[(i + poli.length - 1) % poli.length];
    const [bx, bz] = poli[(i + 1) % poli.length];
    let nx = bz - az;
    let nz = -(bx - ax);
    const l = Math.hypot(nx, nz) || 1;
    nx /= l;
    nz /= l;
    if (nx * (x - cx) + nz * (z - cz) < 0) { nx = -nx; nz = -nz; }
    return [x + nx * fuera, z + nz * fuera];
  });
  if (!paso) return afuera;
  let largo = 0;
  const acum = [0];
  for (let i = 0; i < afuera.length; i++) {
    const [ax, az] = afuera[i];
    const [bx, bz] = afuera[(i + 1) % afuera.length];
    largo += Math.hypot(bx - ax, bz - az);
    acum.push(largo);
  }
  const cuantos = Math.max(6, Math.round(largo / paso));
  const puntos = [];
  for (let k = 0, i = 0; k < cuantos; k++) {
    const d = (k / cuantos) * largo;
    while (acum[i + 1] < d) i++;
    const t = (d - acum[i]) / (acum[i + 1] - acum[i]);
    const [ax, az] = afuera[i];
    const [bx, bz] = afuera[(i + 1) % afuera.length];
    puntos.push([ax + (bx - ax) * t, az + (bz - az) * t]);
  }
  return puntos;
}

function aro3d(puntos, y, grosor, plano) {
  const curva = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, y, z)), true);
  return new THREE.TubeGeometry(curva, plano ? 28 : 96, grosor, plano ? 4 : 8, true);
}

// Una piedra con su montura. Deja el metal y las piedras ya colocados en su sitio.
function cabeza(sal, f, radio, { cx = 0, y = Y, tipo = "garras", destino = "centro", plano = false }) {
  const giro = f.gira ? Math.PI / 2 : 0;
  const poner = (g) => {
    if (giro) g.rotateY(giro);
    g.translate(cx, 0, 0);
    return g;
  };
  const gema = torno(PERFIL, f, radio, f.lados);
  gema.translate(0, y, 0);
  sal[destino].push(poner(gema));

  if (tipo === "bisel") {
    const copa = torno(PERFIL_COPA, f, radio, f.lados);
    copa.translate(0, y, 0);
    sal.metal.push(poner(copa));
    sal.metal.push(poner(aro3d(contorno(f, radio, 0.035), y + 0.07, 0.04, plano)));
    const alto = y - 0.8 * radio - R_ARO;
    const pie = new THREE.CylinderGeometry(radio * 0.2, radio * 0.34, alto + 0.08, plano ? 6 : 16);
    pie.translate(0, R_ARO + alto / 2, 0);
    sal.metal.push(poner(pie));
    return;
  }

  const galeria = aro3d(contorno(f, radio * 0.62, 0), y - 0.19, 0.024, plano);
  sal.metal.push(poner(galeria));
  for (const [gx, gz] of f.garras) {
    const x = gx * radio;
    const z = gz * radio;
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x * 0.28, R_ARO + 0.02, z * 0.28),
      new THREE.Vector3(x * 0.78, y - 0.2, z * 0.78),
      new THREE.Vector3(x * 1.05, y, z * 1.05),
      new THREE.Vector3(x * 0.9, y + 0.085, z * 0.9),
    ]);
    sal.metal.push(poner(new THREE.TubeGeometry(curva, plano ? 7 : 20, 0.03, plano ? 4 : 8, false)));
    const punta = new THREE.SphereGeometry(0.038, plano ? 5 : 12, plano ? 3 : 10);
    punta.translate(x * 0.9, y + 0.085, z * 0.9);
    sal.metal.push(poner(punta));
  }

  if (tipo === "halo") {
    const chico = 0.05;
    const puntos = contorno(f, radio, chico + 0.035, chico * 2.1);
    for (const [x, z] of puntos) {
      const g = torno(PERFIL, FORMAS.redonda, chico, 8);
      g.translate(x, y + 0.02, z);
      sal.chicas.push(poner(g));
    }
    sal.metal.push(poner(aro3d(contorno(f, radio, chico + 0.035), y - 0.01, chico * 0.95, plano)));
  }
}

// Aro trenzado: dos hilos que se cruzan a lo largo del anillo.
class Hilo extends THREE.Curve {
  constructor(fase) {
    super();
    this.fase = fase;
  }
  getPoint(t, destino = new THREE.Vector3()) {
    const a = t * Math.PI * 2;
    const k = a * 13 + this.fase;
    const r = R_ARO + Math.cos(k) * 0.05;
    return destino.set(Math.sin(a) * r, Math.cos(a) * r, Math.sin(k) * 0.085);
  }
}

// modelo: laterales | solitario | halo | trilogia | torzal | bisel
// "plano" produce la versión de pocas líneas que se usa para el dibujo 3D.
export function crearSortija({ modelo, talla }, plano = false) {
  const f = FORMAS[talla] || FORMAS.redonda;
  const radio = R * f.tam;
  const sal = { metal: [], centro: [], chicas: [] };

  if (modelo === "torzal") {
    for (const fase of [0, Math.PI]) {
      sal.metal.push(new THREE.TubeGeometry(new Hilo(fase), plano ? 110 : 360, 0.058, plano ? 4 : 10, true));
    }
  } else {
    const aro = new THREE.TorusGeometry(R_ARO, TUBO, plano ? 8 : 28, plano ? 60 : 140);
    aro.scale(1, 1, 1.4);
    sal.metal.push(aro);
  }

  cabeza(sal, f, radio, { tipo: modelo === "bisel" ? "bisel" : modelo === "halo" ? "halo" : "garras", plano });

  if (modelo === "laterales") {
    for (const lado of [-1, 1]) {
      for (const grados of [21, 29, 37]) {
        const a = (lado * grados * Math.PI) / 180;
        const r = R_ARO + TUBO + 0.012;
        const g = torno(PERFIL, FORMAS.redonda, 0.072, 12);
        g.rotateZ(-a);
        g.translate(Math.sin(a) * r, Math.cos(a) * r, 0);
        sal.chicas.push(g);
      }
    }
  }

  if (modelo === "trilogia") {
    const medio = f.gira ? radio * f.sz : radio * f.sx;
    const chico = radio * 0.62;
    for (const lado of [-1, 1]) {
      cabeza(sal, REDONDA_4, chico, { cx: lado * (medio + chico + 0.05), y: Y - 0.09, destino: "chicas", plano });
    }
  }

  const unir = (lista) => {
    if (!lista.length) return null;
    const g = mergeGeometries(lista);
    lista.forEach((x) => x.dispose());
    return g;
  };
  const r = { metal: unir(sal.metal), centro: unir(sal.centro), chicas: unir(sal.chicas) };
  r.liberar = () => [r.metal, r.centro, r.chicas].forEach((g) => g?.dispose());
  return r;
}
