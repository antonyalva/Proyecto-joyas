import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { crearSortija } from "./joyas3d.js";
import { N, leer, pose } from "./recorrido.js";
import { SORTIJAS } from "./data.js";

const METAL = { amarillo: "#f7c66a", blanco: "#e6e7ea", rosado: "#eeb096" };
const GEMA = {
  diamante: { color: "#ffffff", fuego: 0.55 },
  moissanita: { color: "#f6fbff", fuego: 1 },
  esmeralda: { color: "#17b673", fuego: 0 },
  rubi: { color: "#e0214f", fuego: 0 },
  zafiro: { color: "#2a5fe0", fuego: 0 },
};
const CERA = new THREE.Color("#c8923a"); // cera color miel, para que todo el proceso se lea en tonos de oro
const FRIO = new THREE.Color("#000000");
const AL_ROJO = new THREE.Color("#ff5a0a");
const BRASA = new THREE.Color("#ff9b2e");
const CHISPAS = 80;
const NIEBLA = "#eceff2";
const RC = 6; // radio de la rueda de sortijas
const RC_PORTADA = 4.2; // radio con que se ve en la portada
const PASO = (Math.PI * 2) / N;

const limitar = (v) => Math.min(1, Math.max(0, v));
const mezcla = THREE.MathUtils.lerp;
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const metalNuevo = (color) => new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.1, color });
// Piedra facetada que refleja las luces del estudio: se ve igual en cualquier equipo.
const gemaNueva = (piedra) =>
  new THREE.MeshPhysicalMaterial({
    flatShading: true, roughness: 0.04, metalness: 0.35, envMapIntensity: 2.3, clearcoat: 1,
    iridescenceIOR: 2.2, iridescenceThicknessRange: [200, 700],
    color: GEMA[piedra].color, iridescence: GEMA[piedra].fuego,
  });

// Estado del scroll, suavizado, compartido por la rueda y por "tu sortija".
const mov = { u: 0, h: 1, m: 0, cuadros: 0 };

// La rueda: las ocho sortijas del catálogo. En la portada se ve completa, de frente;
// al bajar gira como una noria y deja una sortija a la vez delante.
function Rueda() {
  const viewport = useThree((s) => s.viewport);
  const scene = useThree((s) => s.scene);
  const rueda = useRef();
  const aros = useRef([]);

  const piezas = useMemo(() => {
    const metales = Object.fromEntries(Object.keys(METAL).map((k) => [k, metalNuevo(METAL[k])]));
    const gemas = Object.fromEntries(Object.keys(GEMA).map((k) => [k, gemaNueva(k)]));
    return { metales, gemas, geos: SORTIJAS.map((s) => crearSortija(s)) };
  }, []);
  useEffect(() => () => {
    piezas.geos.forEach((g) => g.liberar());
    [...Object.values(piezas.metales), ...Object.values(piezas.gemas)].forEach((m) => m.dispose());
  }, [piezas]);

  const tmp = useMemo(() => ({
    q: new THREE.Quaternion(), qa: new THREE.Quaternion(), qi: new THREE.Quaternion(),
    X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, 1, 0), Z: new THREE.Vector3(0, 0, 1),
  }), []);

  useFrame((estado, dtReal) => {
    const dt = Math.min(dtReal, 0.12);
    const o = leer();
    const directo = mov.cuadros++ < 3;
    for (const k of ["u", "h", "m"]) mov[k] = directo ? o[k] : THREE.MathUtils.damp(mov[k], o[k], 5, dt);
    const { u, h, m } = mov;
    const t = sinMovimiento ? 0 : estado.clock.elapsedTime;
    const movil = viewport.aspect < 0.85;

    rueda.current.visible = m < 0.995;
    if (!rueda.current.visible) return;

    // Orientación: gira sobre su eje; en la portada el eje se pone vertical y se inclina hacia la cámara.
    const { q, qa, qi, X, Y, Z } = tmp;
    q.setFromAxisAngle(X, 0.62 * h);
    q.multiply(qa.setFromAxisAngle(Z, (h * Math.PI) / 2));
    q.multiply(qa.setFromAxisAngle(X, -u * PASO + h * t * 0.12));
    rueda.current.quaternion.copy(q);

    const escala = mezcla(1, (movil ? 0.4 : 1) * (RC_PORTADA / RC), h);
    rueda.current.scale.setScalar(escala);
    rueda.current.position.set(
      mezcla(movil ? 0 : viewport.width * 0.2, 0, h),
      mezcla(movil ? viewport.height * 0.165 : -0.05, movil ? viewport.height * 0.19 : 0.25, h) + m * 9,
      mezcla(-RC, -5, h),
    );
    scene.fog.near = mezcla(9.6, 11.5, h);
    scene.fog.far = mezcla(19, 25, h);

    // Cada sortija se mantiene de pie y mirando al frente aunque la rueda gire.
    qi.copy(q).invert();
    const tam = mezcla(movil ? Math.min(0.62, viewport.width / 4.4) : Math.min(1, viewport.width / 6) * 0.95, 0.5 * (RC / RC_PORTADA), h);
    aros.current.forEach((g, i) => {
      const vaiven = Math.sin(t * 0.5 + i * 1.7) * 0.14;
      // Un poco inclinada hacia la cámara, para que la piedra se vea desde arriba.
      g.quaternion.copy(qi).multiply(qa.setFromAxisAngle(X, 0.3)).multiply(qa.setFromAxisAngle(Y, 0.5 + vaiven + (Math.abs(u - i) < 0.5 ? pose.arrastre : 0)));
      // Fuera de la portada solo se ven la sortija del frente y sus dos vecinas.
      const lejos = Math.min(Math.abs(u - i), N - Math.abs(u - i));
      const cerca = limitar(2 - lejos);
      g.scale.setScalar(tam * (h + (1 - h) * cerca));
      g.visible = h > 0.01 || cerca > 0.01;
    });
  });

  return (
    <group ref={rueda}>
      {SORTIJAS.map((s, i) => {
        const a = i * PASO;
        const geo = piezas.geos[i];
        return (
          <group key={s.id} ref={(g) => (aros.current[i] = g)} position={[0, -Math.sin(a) * RC, Math.cos(a) * RC]}>
            <group position-y={-0.25}>
              <mesh geometry={geo.metal} material={piezas.metales[s.metal]} />
              <mesh geometry={geo.centro} material={piezas.gemas[s.piedra]} />
              {geo.chicas && <mesh geometry={geo.chicas} material={piezas.gemas.diamante} />}
            </group>
          </group>
        );
      })}
    </group>
  );
}

// "Tu sortija": la que el visitante arma, y la misma que luego recorre las etapas del taller.
function Tuya({ config, foto }) {
  const viewport = useThree((s) => s.viewport);
  const raiz = useRef();
  const giro = useRef();
  const mCentro = useRef();
  const mChicas = useRef();

  const clave = `${config.modelo}|${config.talla}`;
  const geo = useMemo(() => {
    const c = { modelo: config.modelo, talla: config.talla };
    return { fina: crearSortija(c), plano: crearSortija(c, true) };
  }, [clave]);
  useEffect(() => () => { geo.fina.liberar(); geo.plano.liberar(); }, [geo]);

  const mat = useMemo(() => ({
    metal: metalNuevo(METAL.amarillo),
    alambre: new THREE.MeshBasicMaterial({ wireframe: true, color: "#8a6516", transparent: true, opacity: 0, depthWrite: false, fog: false }),
    gema: gemaNueva("diamante"),
    chica: gemaNueva("diamante"),
  }), []);
  useEffect(() => () => Object.values(mat).forEach((x) => x.dispose()), [mat]);

  // Fundición: el chorro de oro líquido que cae sobre la pieza y las chispas que saltan.
  const chorro = useRef();
  const chispas = useRef();
  const fuego = useMemo(() => {
    // Chispa redonda con el borde difuminado.
    const lienzo = document.createElement("canvas");
    lienzo.width = lienzo.height = 32;
    const c = lienzo.getContext("2d");
    const brillo = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    brillo.addColorStop(0, "#ffffff");
    brillo.addColorStop(0.35, "rgba(255,255,255,0.9)");
    brillo.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = brillo;
    c.fillRect(0, 0, 32, 32);
    const punto = new THREE.CanvasTexture(lienzo);
    const puntos = new THREE.BufferGeometry();
    puntos.setAttribute("position", new THREE.BufferAttribute(new Float32Array(CHISPAS * 3), 3));
    return {
      chorro: new THREE.CylinderGeometry(0.022, 0.05, 7, 14, 1, true).translate(0, 3.5, 0),
      puntos,
      punto,
      liquido: new THREE.MeshBasicMaterial({ color: "#ffab2e", transparent: true, opacity: 0, toneMapped: false, fog: false, depthWrite: false }),
      chispa: new THREE.PointsMaterial({
        color: "#ffb347", size: 0.11, map: punto, transparent: true, opacity: 0, toneMapped: false, fog: false,
        depthWrite: false, blending: THREE.AdditiveBlending,
      }),
    };
  }, []);
  useEffect(() => () => Object.values(fuego).forEach((x) => x.dispose()), [fuego]);
  useEffect(() => {
    mat.gema.color.set(GEMA[config.piedra].color);
    mat.gema.iridescence = GEMA[config.piedra].fuego;
  }, [config.piedra, mat]);

  const actual = useRef(null);
  const oculta = useRef(0); // 1 = en "Hazla tuya" se está viendo la foto, no la sortija 3D
  const colorMetal = useRef(new THREE.Color(METAL[config.metal]));
  const meta = useMemo(() => new THREE.Color(), []);

  useFrame((estado, dtReal) => {
    const dt = Math.min(dtReal, 0.12);
    const lectura = leer();
    const o = lectura.tuya;
    oculta.current = THREE.MathUtils.damp(oculta.current, foto ? lectura.arma : 0, 9, dt);
    if (!actual.current) actual.current = { ...o };
    const a = actual.current;
    for (const k in o) a[k] = mov.cuadros < 4 ? o[k] : THREE.MathUtils.damp(a[k], o[k], 5, dt);

    raiz.current.visible = mov.m > 0.005 && oculta.current < 0.995;
    if (!raiz.current.visible) return;

    const movil = viewport.aspect < 0.85;
    raiz.current.position.set(
      movil ? 0 : a.x * viewport.width * 0.235,
      (movil ? viewport.height * 0.165 : 0) - (1 - mov.m) * 9,
      0,
    );
    raiz.current.scale.setScalar((1 - oculta.current) * a.s * (movil ? Math.min(0.62, viewport.width / 4.4) : Math.min(1, viewport.width / 6)));
    const vaiven = sinMovimiento ? 0 : Math.sin(estado.clock.elapsedTime * 0.45) * 0.16;
    giro.current.rotation.set(a.rx, a.ry + vaiven + pose.arrastre, 0);

    const solido = limitar(a.f);
    const fundido = limitar(a.f - 1);
    const engastado = limitar(a.f - 2);
    mat.alambre.opacity = (1 - solido) * 0.7;
    mat.alambre.visible = solido < 0.99;
    mat.metal.opacity = solido;
    mat.metal.transparent = solido < 0.999;
    mat.metal.visible = solido > 0.005;
    meta.set(METAL[config.metal]);
    colorMetal.current.lerp(meta, 1 - Math.exp(-7 * dt));
    mat.metal.color.copy(CERA).lerp(colorMetal.current, fundido);
    mat.metal.metalness = fundido;
    mat.metal.roughness = 0.62 - 0.2 * fundido - 0.32 * engastado;

    // En la fundición la pieza está al rojo vivo; al pasar al engaste se enfría y queda en oro pulido.
    const calor = limitar(1 - Math.abs(a.f - 2) / 0.8);
    mat.metal.emissive.copy(FRIO).lerp(AL_ROJO, calor);
    mat.metal.emissiveIntensity = calor * 1.05;
    mat.metal.color.lerp(BRASA, calor * 0.8);
    mat.metal.roughness += calor * 0.3;
    const hayFuego = calor > 0.01;
    chorro.current.visible = chispas.current.visible = hayFuego;
    if (hayFuego) {
      const t = sinMovimiento ? 0 : estado.clock.elapsedTime;
      fuego.liquido.opacity = calor;
      fuego.chispa.opacity = calor;
      chorro.current.scale.set(1 + 0.22 * Math.sin(t * 11), 1, 1 + 0.22 * Math.cos(t * 9));
      const p = fuego.puntos.attributes.position;
      for (let i = 0; i < CHISPAS; i++) {
        // Cada chispa repite su salto: sale del punto donde cae el oro y vuelve a caer.
        const vida = (t * (0.7 + (i % 5) * 0.09) + i * 0.618) % 1;
        const angulo = i * 2.399;
        const empuje = 0.5 + ((i * 37) % 10) * 0.09;
        p.setXYZ(i, Math.cos(angulo) * empuje * vida, 1.15 + (1.6 + (i % 4) * 0.3) * vida - 3.4 * vida * vida, Math.sin(angulo) * empuje * vida);
      }
      p.needsUpdate = true;
    }

    // Las piedras llegan al final: bajan a su sitio durante el engaste.
    for (const malla of [mCentro.current, mChicas.current]) {
      if (!malla) continue;
      malla.visible = engastado > 0.005;
      malla.position.y = (1 - engastado) * 0.7;
      malla.material.opacity = engastado;
      malla.material.transparent = engastado < 0.999;
    }
  });

  return (
    <group ref={raiz} visible={false}>
      <mesh ref={chorro} geometry={fuego.chorro} material={fuego.liquido} position-y={1.15} visible={false} />
      <points ref={chispas} geometry={fuego.puntos} material={fuego.chispa} visible={false} frustumCulled={false} />
      <group ref={giro}>
        <group position-y={-0.25}>
          <mesh geometry={geo.fina.metal} material={mat.metal} />
          <mesh geometry={geo.plano.metal} material={mat.alambre} />
          <mesh geometry={geo.plano.centro} material={mat.alambre} />
          <mesh ref={mCentro} geometry={geo.fina.centro} material={mat.gema} />
          {geo.fina.chicas && <mesh ref={mChicas} geometry={geo.fina.chicas} material={mat.chica} />}
        </group>
      </group>
    </group>
  );
}

export default function Escena({ config, activo, foto }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 30, position: [0, 0, 9], near: 0.5, far: 60 }}
      gl={{ antialias: true, alpha: true }}
      frameloop={activo ? "always" : "never"}
    >
      <fog attach="fog" args={[NIEBLA, 9.6, 19]} />
      <Rueda />
      {/* Con fotos en "Hazla tuya" y en el taller, la sortija 3D suelta solo se usa como respaldo. */}
      {!foto && <Tuya config={config} foto={foto} />}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#8d949c"]} />
        <Lightformer form="rect" intensity={7} position={[0, 6, 0]} target={[0, 0, 0]} scale={[9, 9, 1]} />
        <Lightformer form="rect" intensity={5} position={[-6, 1.5, 2]} target={[0, 0, 0]} scale={[7, 2, 1]} />
        <Lightformer form="rect" intensity={4} position={[6, 0.5, 3]} target={[0, 0, 0]} scale={[7, 1.2, 1]} />
        <Lightformer form="ring" intensity={3} color="#fff3d6" position={[0, 1.5, 7]} target={[0, 0, 0]} scale={3} />
        <Lightformer form="rect" color="#465059" position={[0, -6, 0]} target={[0, 0, 0]} scale={[12, 12, 1]} />
      </Environment>
    </Canvas>
  );
}
