import { useEffect, useRef } from "react";

const CLIPS = 4;
const CUADROS = 40; // por clip: 5 segundos a 8 cuadros por segundo
const FUNDIDO = 0.1; // tramo final de cada paso en el que se funde con el siguiente
const ruta = (clip, cuadro) => `./img/taller/cine/${clip + 1}-${String(cuadro + 1).padStart(2, "0")}.webp`;

/* El video del taller, cuadro a cuadro: el scroll por la sección decide qué cuadro se ve. */
export default function Cine({ seccion }) {
  const lienzo = useRef(null);
  const fondo = useRef(null); // el mismo cuadro, desenfocado, para llenar lo que el video no cubre

  useEffect(() => {
    const el = lienzo.current;
    const zona = document.getElementById(seccion);
    if (!el || !zona) return;
    const c = el.getContext("2d");
    const cuadros = Array.from({ length: CLIPS }, () => new Array(CUADROS).fill(null));
    let cargados = false, pedido = 0, actual = -1, meta = 0, pintado = "";

    const cargar = () => {
      if (cargados) return;
      cargados = true;
      // Primero un cuadro de cada cuatro de todos los clips, luego el resto: así nunca se ve vacío.
      const orden = [];
      for (const paso of [4, 2, 1]) {
        for (let k = 0; k < CLIPS; k++) for (let i = 0; i < CUADROS; i += paso) if (!orden.includes(k * CUADROS + i)) orden.push(k * CUADROS + i);
      }
      let sig = 0;
      const otro = () => {
        if (sig >= orden.length) return;
        const n = orden[sig++], k = Math.floor(n / CUADROS), i = n % CUADROS;
        const img = new Image();
        img.onload = () => { cuadros[k][i] = img; pintado = ""; otro(); };
        img.onerror = otro;
        img.src = ruta(k, i);
      };
      for (let h = 0; h < 6; h++) otro();
    };

    const cerca = (k, i) => {
      for (let d = 0; d < CUADROS; d++) {
        if (cuadros[k][i - d]) return cuadros[k][i - d];
        if (cuadros[k][i + d]) return cuadros[k][i + d];
      }
      return null;
    };

    const medir = () => {
      const r = zona.getBoundingClientRect();
      const alto = window.innerHeight;
      if (r.top < alto * 2.5 && r.bottom > -alto) cargar();
      document.documentElement.classList.toggle("sobre-video", r.top < 30 && r.bottom > 30);
      // Cada clip va con su texto: está a la mitad cuando el texto pasa por la línea de lectura
      // (el centro de la pantalla; en el celular más abajo, donde descansa la tarjeta).
      const textos = zona.querySelectorAll(".escena__texto");
      if (textos.length < 2) return;
      const centro = (e) => { const q = e.getBoundingClientRect(); return q.top + q.height / 2; };
      const linea = alto * (window.innerWidth <= 820 ? 0.8 : 0.5);
      const paso = centro(textos[1]) - centro(textos[0]);
      meta = Math.min(CLIPS - 0.0001, Math.max(0, (linea - centro(textos[0])) / paso + 0.5));
    };

    const pintar = () => {
      pedido = requestAnimationFrame(pintar);
      medir();
      actual = actual < 0 ? meta : actual + (meta - actual) * 0.18;
      const k = Math.floor(actual), t = actual - k;
      const i = Math.min(CUADROS - 1, Math.floor(t * CUADROS));
      const mezcla = k < CLIPS - 1 && t > 1 - FUNDIDO ? (t - (1 - FUNDIDO)) / FUNDIDO : 0;
      const clave = `${k}-${i}-${mezcla.toFixed(2)}`;
      if (clave === pintado) return;
      const a = cerca(k, i);
      if (!a) return;
      c.globalAlpha = 1;
      c.drawImage(a, 0, 0, el.width, el.height);
      if (mezcla > 0) {
        const b = cerca(k + 1, 0);
        if (b) { c.globalAlpha = mezcla; c.drawImage(b, 0, 0, el.width, el.height); }
      }
      fondo.current?.getContext("2d").drawImage(el, 0, 0, 120, 150);
      pintado = clave;
    };
    pedido = requestAnimationFrame(pintar);
    return () => { cancelAnimationFrame(pedido); document.documentElement.classList.remove("sobre-video"); };
  }, [seccion]);

  return (
    <div className="cine" aria-hidden="true">
      <canvas className="cine__fondo" ref={fondo} width="120" height="150" />
      <figure className="cine__marco">
        <canvas className="cine__video" ref={lienzo} width="600" height="750" />
        <figcaption>Video ilustrativo generado por computadora.</figcaption>
      </figure>
    </div>
  );
}
