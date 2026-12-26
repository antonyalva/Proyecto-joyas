import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import Cine from "./Cine.jsx";
import { N, leer, medir, pose, scrollDe } from "./recorrido.js";
import {
  ARREGLOS, JOYAS, MAPA, METALES, MODELOS, PASOS, PIEDRAS, SORTIJAS, TALLAS, TELEFONO, TIPOS, etiqueta, wa,
} from "./data.js";

const Escena = lazy(() => import("./Escena.jsx"));
const Giro = lazy(() => import("./Giro.jsx"));

const img = (id) => `./img/catalogo/${id}.webp`;
const porId = Object.fromEntries(JOYAS.map((j) => [j.id, j]));
const QUILATES = { amarillo: ["18", "21", "24"], blanco: ["18"], rosado: ["18"] };
const conCine = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const OTRAS = TIPOS.filter(([tipo]) => tipo !== "sortija");
const FOTOS_TALLER = [
  "Pantalla con el modelo 3D de una sortija en líneas doradas",
  "Modelo de la sortija tallado en cera verde sobre el banco del joyero",
  "Oro fundido cayendo de un crisol a un molde de fundición",
  "Sortija de oro en una prensa de madera mientras se fija el diamante",
];

const hayWebGL = (() => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
})();

function Opciones({ titulo, nombre, valor, opciones, alElegir }) {
  return (
    <fieldset className="opciones">
      <legend>{titulo}</legend>
      <div className="opciones__lista">
        {opciones.map(([clave, texto]) => (
          <label key={clave} className="opcion">
            <input type="radio" name={nombre} value={clave} checked={valor === clave} onChange={() => alElegir(clave)} />
            <span>{texto}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function App() {
  const relato = useRef(null);
  const lenis = useRef(null);
  const [activo, setActivo] = useState(true);
  const [frente, setFrente] = useState(-1); // -1 es la portada; 0 a 7, la sortija que está delante
  const [lista, setLista] = useState([]);
  // En "Hazla tuya" se ve la foto; al arrastrarla se cambia por el modelo 3D, que gira y luego vuelve a la foto.
  const [girando, setGirando] = useState(false);

  // Celular: la vitrina está fija a la pantalla y se suelta cuando su sección termina.
  useEffect(() => {
    const seccion = document.querySelector("#vitrina"), fijo = document.querySelector(".vitrina__fijo");
    if (!seccion || !fijo) return;
    const revisar = () => fijo.classList.toggle("se-suelta", seccion.getBoundingClientRect().bottom <= window.innerHeight);
    revisar();
    window.addEventListener("scroll", revisar, { passive: true });
    window.addEventListener("resize", revisar);
    return () => { window.removeEventListener("scroll", revisar); window.removeEventListener("resize", revisar); };
  }, []);
  const [grupo, setGrupo] = useState("modelo"); // en el celular se ve un grupo de opciones a la vez
  const giro = useRef({ angulo: 0, tocando: false, ultimo: 0, x: 0 });
  const [fotos, setFotos] = useState({ actual: null, previa: null });
  const [sinFoto, setSinFoto] = useState(() => new Set());
  const [config, setConfig] = useState(() => {
    const s = SORTIJAS[0];
    return { modelo: s.modelo, metal: s.metal, quilates: String(s.quilates), piedra: s.piedra, talla: s.talla };
  });

  useEffect(() => {
    // Solo para revisar una posición concreta sin hacer scroll: ?y=2400
    const y = Number(new URLSearchParams(location.search).get("y"));
    if (y) {
      pose.fijo = y;
      document.querySelector("main").style.transform = `translateY(${-y}px)`;
    }

    const revisar = () => {
      setActivo(relato.current.getBoundingClientRect().bottom > 0);
      const q = leer().q;
      setFrente(q < 0.5 ? -1 : Math.min(N - 1, Math.max(0, Math.round(q - 1))));
    };
    const remedir = () => {
      medir();
      revisar();
    };
    remedir();
    window.addEventListener("resize", remedir);
    window.addEventListener("load", remedir);
    window.addEventListener("scroll", revisar, { passive: true });
    document.fonts?.ready.then(remedir);

    // Scroll suave en computadora; en el celular se deja el scroll propio del teléfono.
    const fino = window.matchMedia("(pointer: fine)").matches;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cuadro;
    if (fino && !quieto) {
      lenis.current = new Lenis({ lerp: 0.11 });
      const paso = (t) => {
        lenis.current.raf(t);
        cuadro = requestAnimationFrame(paso);
      };
      cuadro = requestAnimationFrame(paso);
    }
    const alClic = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const destino = a && document.querySelector(a.getAttribute("href"));
      if (!destino) return;
      e.preventDefault();
      irA(destino);
    };
    document.addEventListener("click", alClic);

    return () => {
      window.removeEventListener("resize", remedir);
      window.removeEventListener("load", remedir);
      window.removeEventListener("scroll", revisar);
      document.removeEventListener("click", alClic);
      cancelAnimationFrame(cuadro);
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, []);

  // Acepta un elemento o una posición en píxeles.
  const irA = (destino) => {
    if (lenis.current) return lenis.current.scrollTo(destino);
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = typeof destino === "number" ? destino : destino.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: quieto ? "auto" : "smooth" });
  };
  const girarA = (i) => irA(scrollDe(Math.min(N - 1, Math.max(-1, i))));

  // Girar la sortija arrastrando con el mouse.
  const arrastre = useRef(null);
  const girar = {
    onPointerDown: (e) => {
      if (e.pointerType === "mouse" && !e.target.closest("label, a, button")) arrastre.current = e.clientX;
    },
    onPointerMove: (e) => {
      if (arrastre.current === null) return;
      pose.arrastre += (e.clientX - arrastre.current) * 0.008;
      arrastre.current = e.clientX;
    },
    onPointerUp: () => (arrastre.current = null),
    onPointerLeave: () => (arrastre.current = null),
  };

  const elegir = (clave, valor) =>
    setConfig((c) => {
      const n = { ...c, [clave]: valor };
      if (!QUILATES[n.metal].includes(n.quilates)) n.quilates = "18"; // blanco y rosado solo en 18k
      return n;
    });
  const personalizar = (s) => {
    setConfig({ modelo: s.modelo, metal: s.metal, quilates: String(s.quilates), piedra: s.piedra, talla: s.talla });
    irA(document.querySelector("#arma"));
  };

  // La foto de la combinación elegida. La moissanita usa la del diamante: en foto se ven iguales.
  const claveFoto = [config.modelo, config.metal, config.piedra === "moissanita" ? "diamante" : config.piedra, config.talla].join("-");
  const hayFoto = !sinFoto.has(claveFoto);
  useEffect(() => {
    if (sinFoto.has(claveFoto)) return;
    const src = `./img/real/${claveFoto}.webp`;
    const imagen = new Image();
    let vigente = true;
    imagen.onload = () => vigente && setFotos((f) => (f.actual === src ? f : { actual: src, previa: f.actual }));
    // Si esa combinación aún no tiene foto, se muestra la sortija 3D.
    imagen.onerror = () => vigente && setSinFoto((s) => new Set(s).add(claveFoto));
    imagen.src = src;
    return () => { vigente = false; };
  }, [claveFoto]);
  const fotoLista = hayFoto && !!fotos.actual;
  const conFoto = fotoLista && !girando;
  const arrastrarFoto = {
    onPointerDown: (e) => {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* puntero ya liberado */ }
      Object.assign(giro.current, { tocando: true, x: e.clientX, ultimo: performance.now() });
      setGirando(true);
    },
    onPointerMove: (e) => {
      const g = giro.current;
      if (!g.tocando) return;
      g.angulo += (e.clientX - g.x) * 0.012;
      g.x = e.clientX;
      g.ultimo = performance.now();
    },
    onPointerUp: () => Object.assign(giro.current, { tocando: false, ultimo: performance.now() }),
    onPointerCancel: () => Object.assign(giro.current, { tocando: false, ultimo: performance.now() }),
  };

  const resumen = `Sortija modelo ${etiqueta(MODELOS.sortija, config.modelo).toLowerCase()} en ${etiqueta(METALES, config.metal).toLowerCase()} de ${config.quilates}k con ${etiqueta(PIEDRAS, config.piedra).toLowerCase()} de talla ${etiqueta(TALLAS, config.talla).toLowerCase()}`;

  const alternar = (id) => setLista((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const mensajeLista = useMemo(() => {
    const linea = (id) => {
      const j = porId[id];
      return `${j.tipo === "aros" ? "Aros " + j.nombre.toLowerCase() : j.nombre} (${j.detalle.toLowerCase()})`;
    };
    if (lista.length === 1) return `Hola, Joyería Pulido. Quiero cotizar: ${linea(lista[0])}.`;
    return "Hola, Joyería Pulido. Quiero cotizar estas joyas:\n" + lista.map((id) => `- ${linea(id)}`).join("\n");
  }, [lista]);

  const consulta = wa("Hola, Joyería Pulido. Vi su web y quiero hacer una consulta.");

  return (
    <>
      <div className="fondo" aria-hidden="true">
        {hayWebGL ? (
          <Suspense fallback={null}>
            <Escena config={config} activo={activo} foto />
          </Suspense>
        ) : (
          <img className="fondo__foto" src={img("solitario-laterales")} alt="" />
        )}
      </div>

      <header className="barra">
        <a className="barra__marca" href="#vitrina">Joyería Pulido</a>
        <nav aria-label="Secciones">
          <a href="#arma">Hazla tuya</a>
          <a href="#taller">Taller</a>
          <a href="#otras">Más joyas</a>
          <a href="#tienda">Tienda</a>
        </nav>
        <a className="boton boton--chico" href={consulta} target="_blank" rel="noopener">WhatsApp</a>
      </header>

      <main>
        <div className="relato" ref={relato}>
          <section id="vitrina" className="vitrina" {...girar}>
            <div className="vitrina__fijo">
              <div className={"capa portada" + (frente === -1 ? " es-activa" : "")} aria-hidden={frente !== -1}>
                <div className="portada__texto">
                  <h1>Gira la vitrina y elige tu sortija</h1>
                  <p className="bajada">Joyeros desde 1984 en el centro de Lima. Ocho sortijas para ver en 3D, por todos lados.</p>
                  <div className="acciones">
                    <button type="button" className="boton" onClick={() => girarA(0)}>Empezar a girar</button>
                    <a className="boton boton--linea" href="#arma">Armar la mía</a>
                  </div>
                </div>
              </div>

              {SORTIJAS.map((s, i) => (
                <article key={s.id} className={"capa ficha" + (frente === i ? " es-activa" : "")} aria-hidden={frente !== i}>
                  <div className="ficha__texto">
                    <p className="paso">Sortija {i + 1} de {N}</p>
                    <h2>{s.nombre}</h2>
                    <p className="bajada">{s.detalle}.</p>
                    <div className="acciones">
                      <a className="boton" target="_blank" rel="noopener"
                        href={wa(`Hola, Joyería Pulido. Quiero cotizar: ${s.nombre} (${s.detalle.toLowerCase()}).`)}>
                        Cotizar esta sortija
                      </a>
                      <button type="button" className="boton boton--linea" onClick={() => personalizar(s)}>Cambiarle el oro o la piedra</button>
                    </div>
                    <div className="pasar">
                      <button type="button" onClick={() => girarA(i - 1)}>Anterior</button>
                      <button type="button" onClick={() => (i === N - 1 ? irA(document.querySelector("#arma")) : girarA(i + 1))}>
                        {i === N - 1 ? "Armar la mía" : "Siguiente"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              <div className={"riel" + (frente === -1 ? "" : " es-activa")}>
                {SORTIJAS.map((s, i) => (
                  <button key={s.id} type="button" aria-label={s.nombre} aria-current={frente === i} onClick={() => girarA(i)} />
                ))}
              </div>
            </div>
          </section>

          <section id="arma" className="escena escena--der" data-parada>
            {hayWebGL && (
              <figure className="foto-real es-visible">
                <div className="foto-real__marco" {...arrastrarFoto}>
                  <div className={"foto-real__fotos" + (conFoto ? " es-activa" : "")}>
                    {fotos.previa && <img key={fotos.previa} className="foto-real__previa" src={fotos.previa} alt="" draggable="false" />}
                    {fotos.actual && <img key={fotos.actual} className="foto-real__nueva" src={fotos.actual} alt={resumen} draggable="false" />}
                  </div>
                  <div className={"foto-real__giro" + (conFoto ? "" : " es-activa")}>
                    <Suspense fallback={null}>
                      <Giro config={config} giro={giro} activo={activo && !conFoto} alQuedarQuieta={() => setGirando(false)} />
                    </Suspense>
                  </div>
                </div>
                <figcaption>
                  <strong>Arrástrala para girarla</strong>
                  <span>Imagen de referencia generada por computadora. La pieza final se confirma al cotizar.</span>
                </figcaption>
              </figure>
            )}
            <form className="escena__texto armar" data-grupo={grupo} onSubmit={(e) => e.preventDefault()}>
              <h2>Hazla tuya</h2>
              <p className="armar__ayuda">Cambia lo que quieras y mírala al instante.</p>
              <div className="armar__pestanas">
                {[["modelo", "Modelo"], ["oro", "Oro"], ["piedra", "Piedra"], ["talla", "Talla"]].map(([clave, texto]) => (
                  <button key={clave} type="button" aria-pressed={grupo === clave} onClick={() => setGrupo(clave)}>{texto}</button>
                ))}
              </div>
              <div className="armar__grupo" data-g="modelo">
              <Opciones titulo="Modelo" nombre="modelo" valor={config.modelo} opciones={MODELOS.sortija} alElegir={(v) => elegir("modelo", v)} />
              </div>
              <div className="armar__par armar__grupo" data-g="oro">
              <Opciones titulo="Oro" nombre="metal" valor={config.metal} opciones={METALES.map(([k, t]) => [k, t.replace("Oro ", "")])} alElegir={(v) => elegir("metal", v)} />
              <Opciones titulo="Quilates" nombre="quilates" valor={config.quilates} opciones={QUILATES[config.metal].map((q) => [q, `${q}k`])} alElegir={(v) => elegir("quilates", v)} />
              </div>
              <div className="armar__grupo" data-g="piedra">
              <Opciones titulo="Piedra" nombre="piedra" valor={config.piedra} opciones={PIEDRAS} alElegir={(v) => elegir("piedra", v)} />
              </div>
              <div className="armar__grupo" data-g="talla">
              <Opciones titulo="Talla de la piedra" nombre="talla" valor={config.talla} opciones={TALLAS} alElegir={(v) => elegir("talla", v)} />
              </div>
              <p className="armar__resumen" aria-live="polite">{resumen}.</p>
              <a className="boton" target="_blank" rel="noopener"
                href={wa(`Hola, Joyería Pulido. Armé esta sortija en su web y quiero cotizarla: ${resumen.toLowerCase()}.`)}>
                Cotizar esta sortija por WhatsApp
              </a>
            </form>
          </section>

          <section id="taller" aria-label="Cómo se hace tu sortija">
            {conCine && <Cine seccion="taller" />}
            {PASOS.map(([titulo, texto], i) => (
              <article className="escena escena--izq" data-parada key={titulo}>
                <div className="escena__texto">
                  <p className="paso">Así se hace la tuya, paso {i + 1} de {PASOS.length}</p>
                  <h2>{titulo}</h2>
                  <p className="bajada">{texto}</p>
                </div>
                {!conCine && (
                  <figure className="taller__foto">
                    <img src={`./img/taller/paso-${i + 1}.webp`} alt={FOTOS_TALLER[i]} loading="lazy" width="880" height="1100" />
                    <figcaption>Imagen ilustrativa generada por computadora.</figcaption>
                  </figure>
                )}
              </article>
            ))}
          </section>
        </div>

        <section id="otras" className="panel">
          <h2>Más joyas</h2>
          <p className="bajada">Toca las que te gustan para añadirlas a tu lista y cotízalas juntas.</p>
          {OTRAS.map(([tipo, titulo]) => (
            <div className="grupo" key={tipo}>
              <h3>{titulo}</h3>
              <ul className="rejilla">
                {JOYAS.filter((j) => j.tipo === tipo).map((j) => (
                  <li key={j.id}>
                    <button type="button" className="joya" aria-pressed={lista.includes(j.id)} onClick={() => alternar(j.id)}>
                      <span className="joya__foto"><img src={img(j.id)} alt="" loading="lazy" width="640" height="640" /></span>
                      <span className="joya__nombre">{j.nombre}</span>
                      <span className="joya__detalle">{j.detalle}</span>
                      <span className="joya__marca">{lista.includes(j.id) ? "En tu lista" : "Añadir a mi lista"}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="nota">Las imágenes son modelos 3D. El color y el tamaño final se confirman al cotizar.</p>
        </section>

        <section className="panel panel--perla">
          <h2>También arreglamos tus joyas</h2>
          <ul className="arreglos">
            {ARREGLOS.map(([titulo, texto]) => <li key={titulo}><strong>{titulo}</strong><span>{texto}</span></li>)}
          </ul>
        </section>

        <section id="tienda" className="panel tienda">
          <h2>Ven a la tienda</h2>
          <div className="tienda__datos">
            <address>Jr. Huallaga 547, Lima, Perú<br />Galería Hnos Guizado<br />3er sótano, tienda 123</address>
            <p>WhatsApp y llamadas<br /><b>{TELEFONO}</b></p>
          </div>
          <div className="acciones">
            <a className="boton boton--claro" href={consulta} target="_blank" rel="noopener">Escribir por WhatsApp</a>
            <a className="boton boton--linea-clara" href={MAPA} target="_blank" rel="noopener">Ver la dirección en el mapa</a>
          </div>
        </section>
      </main>

      {lista.length > 0 && (
        <div className="cotizar">
          <span>{lista.length === 1 ? "1 joya en tu lista" : `${lista.length} joyas en tu lista`}</span>
          <button type="button" onClick={() => setLista([])}>Vaciar</button>
          <a className="boton boton--claro" href={wa(mensajeLista)} target="_blank" rel="noopener">
            {lista.length === 1 ? "Cotizar 1 joya por WhatsApp" : `Cotizar ${lista.length} joyas por WhatsApp`}
          </a>
        </div>
      )}
    </>
  );
}
