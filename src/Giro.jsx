// La sortija de "Hazla tuya" para girar con el mouse o con el dedo.
// Va en un lienzo propio, encima de la foto y con la misma cámara y la misma pose con que se hicieron
// las fotos: al empezar a arrastrar, la foto se cambia por este modelo sin que la sortija salte de sitio.
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, MeshRefractionMaterial } from "@react-three/drei";
import * as THREE from "three";
import { crearSortija } from "./joyas3d.js";

const METAL = { amarillo: "#ffd27d", blanco: "#f4f4f4", rosado: "#f7b89c" };
const GEMA = {
  diamante: { color: "#ffffff", ior: 2.42, aberracion: 0.012 },
  moissanita: { color: "#fbfdff", ior: 2.65, aberracion: 0.03 },
  esmeralda: { color: "#22c27e", ior: 1.58, aberracion: 0.004 },
  rubi: { color: "#e3204d", ior: 1.77, aberracion: 0.004 },
  zafiro: { color: "#2d5fe6", ior: 1.77, aberracion: 0.004 },
};
const VUELTA = Math.PI * 2;
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Un estudio de fotografía pintado a mano: cajas de luz blancas sobre fondo gris con franjas oscuras.
// El contraste es lo que hace brillar el metal y las piedras. No se descarga ningún archivo.
function crearEstudio() {
  const lienzo = document.createElement("canvas");
  lienzo.width = 1024;
  lienzo.height = 512;
  const c = lienzo.getContext("2d");
  const fondo = c.createLinearGradient(0, 0, 0, 512);
  fondo.addColorStop(0, "#f6f6f4");
  fondo.addColorStop(0.42, "#c3c6ca");
  fondo.addColorStop(0.62, "#a9adb2");
  fondo.addColorStop(1, "#7b7f85");
  c.fillStyle = fondo;
  c.fillRect(0, 0, 1024, 512);
  c.fillStyle = "#3d4046";
  for (const [x, ancho] of [[70, 46], [300, 30], [505, 60], [742, 34], [930, 44]]) c.fillRect(x, 190, ancho, 150);
  c.fillRect(0, 300, 1024, 16);
  c.fillStyle = "#ffffff";
  c.shadowColor = "#ffffff";
  c.shadowBlur = 26;
  for (const [x, y, w, h] of [[130, 40, 150, 190], [370, 20, 110, 130], [590, 50, 130, 210], [800, 30, 110, 150], [215, 330, 70, 50], [660, 345, 60, 40]]) c.fillRect(x, y, w, h);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.mapping = THREE.EquirectangularReflectionMapping;
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

// Caras planas de verdad, para que cada faceta de la piedra refleje por separado.
const facetar = (geo) => {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.computeVertexNormals();
  return g;
};

function Sortija({ config, giro, alQuedarQuieta, estudio }) {
  const grupo = useRef();
  const geo = useMemo(() => {
    const g = crearSortija({ modelo: config.modelo, talla: config.talla });
    return { ...g, centro: facetar(g.centro) };
  }, [config.modelo, config.talla]);
  useEffect(() => () => { geo.liberar(); geo.centro.dispose(); }, [geo]);

  const mat = useMemo(() => ({
    metal: new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.1, envMapIntensity: 1.7 }),
    chica: new THREE.MeshPhysicalMaterial({ flatShading: true, roughness: 0.02, metalness: 0.4, envMapIntensity: 3, clearcoat: 1, color: "#ffffff" }),
  }), []);
  useEffect(() => () => Object.values(mat).forEach((m) => m.dispose()), [mat]);
  mat.metal.color.set(METAL[config.metal]);
  const gema = GEMA[config.piedra];

  useFrame((_, dtReal) => {
    const dt = Math.min(dtReal, 0.1);
    const g = giro.current;
    // Al soltarla, espera un momento y vuelve sola a la pose de la foto.
    if (!g.tocando && performance.now() - g.ultimo > 900) {
      const meta = Math.round(g.angulo / VUELTA) * VUELTA;
      g.angulo = sinMovimiento ? meta : THREE.MathUtils.damp(g.angulo, meta, 5, dt);
      if (Math.abs(g.angulo - meta) < 0.006) {
        g.angulo = 0;
        alQuedarQuieta();
      }
    }
    grupo.current.rotation.set(0.6, -0.55 + g.angulo, 0);
  });

  return (
    <group ref={grupo} scale={1.3} position-y={-0.22} rotation={[0.6, -0.55, 0]}>
      <group position-y={-0.25}>
        <mesh geometry={geo.metal} material={mat.metal} />
        <mesh geometry={geo.centro} key={`${config.modelo}-${config.talla}`}>
          <MeshRefractionMaterial
            envMap={estudio} color={gema.color} ior={gema.ior} bounces={3} fresnel={0.7}
            aberrationStrength={gema.aberracion} fastChroma toneMapped={false}
          />
        </mesh>
        {geo.chicas && <mesh geometry={geo.chicas} material={mat.chica} />}
      </group>
    </group>
  );
}

export default function Giro({ config, giro, activo, alQuedarQuieta }) {
  const estudio = useMemo(crearEstudio, []);
  useEffect(() => () => estudio.dispose(), [estudio]);
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 30, position: [0, 0, 9] }}
      gl={{ antialias: true, alpha: true }}
      frameloop={activo ? "always" : "never"}
    >
      <Sortija config={config} giro={giro} alQuedarQuieta={alQuedarQuieta} estudio={estudio} />
      <Environment map={estudio} />
    </Canvas>
  );
}
