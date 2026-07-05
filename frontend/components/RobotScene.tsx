"use client";

// Interactive 3D "robot in a room" hero, inspired by david-hckh.com: a single
// scroll drives a CAMERA TOUR through the room, section by section
// (hero → services → about → contact). Built procedurally from Three.js
// primitives + drei (no external model/HDRI — works offline, no licensing).
//
// The robot stays at its desk, turns from working (back to us) to facing us as
// the tour reaches the services stop, and has a subtle idle float + pointer look.
// All motion is driven by a `progress` ref (0..1) for clean, scrubbable anim.
//
// Client-only (parent dynamic-imports with ssr:false). Honors prefers-reduced-
// motion by snapping to the presenting pose with no idle motion.

// ─────────────────────────────────────────────────────────────────────────────
// CONVENCIONES DE THREE.JS (útil para editar abajo):
//   • Todo mesh se coloca con position={[x, y, z]} (en "unidades" del mundo).
//     x = izquierda(−)/derecha(+), y = abajo(−)/arriba(+), z = fondo(−)/hacia ti(+).
//   • rotation={[x, y, z]} está en RADIANES (Math.PI = 180°).
//   • Cada geometría tiene su propio `args={[...]}` (medidas). Ej:
//       <boxGeometry args={[ancho, alto, fondo]} />
//       <cylinderGeometry args={[radioArriba, radioAbajo, alto, nºLados]} />
//       <planeGeometry args={[ancho, alto]} />
//   • <meshStandardMaterial> reacciona a la luz; <meshBasicMaterial> no (brilla plano).
//     emissive/emissiveIntensity = "que emita luz propia" (para neón/pantallas).
// ─────────────────────────────────────────────────────────────────────────────

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox, ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

// Paleta reutilizada por toda la escena (cámbialas para re-tintar todo de golpe).
const CYAN = "#2ED3FF"; // acento principal (ojos, neón, agua)
const BLUE = "#2563EB"; // acento secundario (degradados)
const SHELL = "#EAEDF3"; // carcasa clara del robot
const SHELL_DK = "#c8ccd6"; // carcasa en sombra
const JOINT = "#2b303c"; // juntas oscuras / cara del robot
const WARM = "#ffb066"; // luz cálida (lámpara)

// easeInOut(t): suaviza un valor 0..1 (arranca y frena despacio). t = progreso 0..1.
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
// smooth(a, b, x): mapea x al rango [a,b] devolviendo 0..1 con curva suave.
//   a = valor donde empieza (→0), b = valor donde acaba (→1), x = valor de entrada.
//   Ej: smooth(0.2, 0.5, p) → 0 si p≤0.2, 1 si p≥0.5, suave en medio.
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// V(x,y,z): atajo para crear un punto 3D (THREE.Vector3).
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// PARADAS DE LA CÁMARA (el "tour" que se recorre con el scroll de la home).
//   p = posición de la cámara (dónde está el "ojo").
//   t = "target": el punto al que MIRA la cámara.
// El scroll (0..1) reparte entre estas paradas: 0=hero, 1/3=servicios, etc.
// Truco: para que el robot (en x≈0) salga a la DERECHA del encuadre, se mira a un
// punto con t.x negativo (miras a la izquierda → el sujeto queda a la derecha).
const WAYPOINTS = [
  { p: V(0.8, 1.1, 6.6), t: V(-0.7, 0.4, 0.2) }, // 0 hero — por encima del hombro
  { p: V(0.0, 0.85, 4.5), t: V(0.0, 0.5, 0.1) }, // 1 servicios — de frente
  { p: V(2.4, 1.35, 4.2), t: V(-0.6, 0.65, -1.0) }, // 2 sobre nosotros — plano de la sala
  { p: V(0.0, 1.05, 7.0), t: V(0.0, 0.6, -0.6) }, // 3 impacto — plano alejado
];

// SALAS a las que "viaja" el robot al pulsar un botón. Cada una define:
//   rx  = posición X final del robot (dónde acaba de lado).
//   ry  = posición Y final (0 = planta principal; FLOOR2_Y = planta inferior).
//   cam = posición de la cámara al llegar.  tgt = a dónde mira la cámara.
//   turn = true → el robot GIRA para mirar hacia donde va (viaje horizontal).
//          false → DESCIENDE mirando a cámara (tipo ascensor).
//   dir  = sentido del giro del guía: +1 derecha, −1 izquierda.
export const FLOOR2_Y = -6.0; // altura de la "planta inferior" (Impact + Contact)
export type RoomKey = "services" | "portfolio" | "impact" | "contact";
const ROOMS: Record<RoomKey, { rx: number; ry: number; cam: THREE.Vector3; tgt: THREE.Vector3; turn: boolean; dir: number }> = {
  services: { rx: 8.5, ry: 0, cam: V(7.8, 0.9, 6.2), tgt: V(7.15, 0.5, 0.2), turn: true, dir: 1 }, // sala a la derecha
  portfolio: { rx: -12, ry: 0, cam: V(-12, 2.6, 9.2), tgt: V(-12, 2.5, -3.0), turn: true, dir: -1 }, // sala aparte, lejos del salón; detrás del robot mirando la pantalla GIGANTE
  impact: { rx: -7, ry: FLOOR2_Y, cam: V(-7.7, 0.9 + FLOOR2_Y, 6.2), tgt: V(-8.35, 0.5 + FLOOR2_Y, 0.2), turn: false, dir: -1 }, // planta inferior izq.
  contact: { rx: 7, ry: FLOOR2_Y, cam: V(6.3, 0.9 + FLOOR2_Y, 6.2), tgt: V(5.65, 0.5 + FLOOR2_Y, 0.2), turn: false, dir: 1 }, // planta inferior dcha.
};
const ROOM2_X = ROOMS.services.rx; // lo usa el componente Workstation (mesa de monitores)

// Datos del portafolio. La imagen se pinta en la pantalla gigante; el resto lo
// usa el overlay del carrusel.
export type GalleryPiece = { id: string; title: string; imageUrl: string; description: string; link?: string | null; kind: "project" | "automation" };

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

// useScreenTexture(): "dibuja" una pantalla de código animada en un <canvas> 2D
// y la convierte en una textura que se pega a las pantallas 3D (monitores).
// Devuelve { texture, draw }: draw(t) la re-dibuja según el tiempo t (segundos).
function useScreenTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 384; // resolución de la textura (px). Más = más nítido, más pesado.
    canvas.height = 240;
    const ctx = canvas.getContext("2d")!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const rows = Array.from({ length: 13 }, (_, i) => ({
      indent: (i % 3) * 26,
      width: 110 + ((i * 61) % 190),
      color: [CYAN, "#8BE8FF", "#A7FFFB", BLUE][i % 4],
    }));
    const draw = (t: number) => {
      ctx.fillStyle = "#0a1120";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#141d31";
      ctx.fillRect(0, 0, canvas.width, 22);
      ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(16 + i * 18, 11, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      rows.forEach((r, i) => {
        const y = 40 + i * 15;
        ctx.fillStyle = r.color;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(16 + r.indent, y, r.width, 6);
      });
      ctx.globalAlpha = 1;
      const line = Math.floor(t / 0.5) % rows.length;
      if (Math.floor(t * 2) % 2 === 0) {
        const y = 40 + line * 15;
        ctx.fillStyle = "#EAFFFF";
        ctx.fillRect(16 + rows[line].indent + rows[line].width + 5, y - 1, 3, 9);
      }
      texture.needsUpdate = true;
    };
    draw(0);
    return { texture, draw };
  }, []);
}

// Warm wooden-plank floor — makes the space read as a HOUSE, not a tech grid.
function useFloorTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const ctx = c.getContext("2d")!;
    const planks = 7;
    const ph = 512 / planks;
    const tones = ["#6b4a2c", "#5c3f26", "#734f2e", "#634529", "#553a23", "#6f4d2d"];
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = tones[i % tones.length];
      ctx.fillRect(0, i * ph, 512, ph);
      ctx.strokeStyle = "rgba(0,0,0,0.10)";
      ctx.lineWidth = 1;
      for (let g = 0; g < 9; g++) {
        const y = i * ph + Math.random() * ph;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(170, y + (Math.random() * 6 - 3), 340, y + (Math.random() * 6 - 3), 512, y);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(0,0,0,0.38)"; // plank seam
      ctx.fillRect(0, i * ph, 512, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

// "Travel" = las 3 señales que mueven al robot/cámara entre salas:
//   fromRoom = sala de la que sale (null = el hub/tour del scroll)
//   toRoom   = sala a la que va (null = volver al hub)
//   blend    = progreso del viaje 0→1 (lo anima RobotHeroPreview con un tween)
type Travel = { fromRoom?: RefObject<RoomKey | null>; toRoom?: RefObject<RoomKey | null>; blend?: RefObject<number> };

// CameraRig: mueve la cámara. useFrame() se ejecuta ~60 veces/seg (cada frame).
function CameraRig({ progress, paused, fromRoom, toRoom, blend }: { progress?: RefObject<number>; paused: boolean } & Travel) {
  const { camera } = useThree(); // la cámara de la escena
  const target = useRef(WAYPOINTS[0].t.clone()); // punto que mira (se suaviza)
  const first = useRef(true); // ¿es el primer frame? (para “saltar” sin animar)
  useFrame(() => {
    // 1) Encuadre del "hub" según el scroll: interpola entre WAYPOINTS.
    const p = paused ? 1 : progress?.current ?? 0; // progreso del scroll 0..1
    const n = WAYPOINTS.length - 1; // nº de tramos entre paradas
    const s = Math.max(0, Math.min(n, p * n)); // posición dentro de los tramos
    const i = Math.min(n - 1, Math.floor(s)); // índice de la parada actual
    const f = easeInOut(s - i); // fracción 0..1 entre parada i e i+1
    const hubPos = WAYPOINTS[i].p.clone().lerp(WAYPOINTS[i + 1].p, f); // .lerp = mezcla A→B
    const hubTgt = WAYPOINTS[i].t.clone().lerp(WAYPOINTS[i + 1].t, f);
    // Interpolate from wherever the bot is (a room, or the hub) to the target.
    // The camera LAGS the robot (it starts moving later and catches up) so you
    // actually see the robot travel/descend inside the frame instead of it
    // looking static while the room slides past.
    // 2) Si hay viaje activo, mezcla del sitio actual (fr) al destino (to).
    const fr = fromRoom?.current ?? null;
    const to = toRoom?.current ?? null;
    const raw = blend?.current ?? 0; // progreso real del viaje 0..1
    // La cámara "va retrasada": empieza a moverse al 28% del viaje (raw-0.28)/0.72.
    // Así el robot ya se ha movido un poco y SE LE VE viajar/bajar en el plano.
    const b = easeInOut(Math.max(0, Math.min(1, (raw - 0.28) / 0.72)));
    const pos = (fr ? ROOMS[fr].cam.clone() : hubPos).lerp(to ? ROOMS[to].cam : hubPos, b);
    const tgt = (fr ? ROOMS[fr].tgt.clone() : hubTgt).lerp(to ? ROOMS[to].tgt : hubTgt, b);
    if (first.current) {
      // Primer frame: colócate ya en el sitio (sin animar) → deep-link sin “swoop”.
      first.current = false;
      camera.position.copy(pos);
      target.current.copy(tgt);
      camera.lookAt(target.current);
      return;
    }
    // .lerp(objetivo, 0.14): acerca la cámara un 14% al objetivo cada frame
    // (efecto “muelle” suave). Sube el 0.14 = más rápido/seco; baja = más lento.
    camera.position.lerp(pos, 0.14);
    target.current.lerp(tgt, 0.14);
    camera.lookAt(target.current); // orienta la cámara hacia el punto objetivo
  });
  return null;
}

// ------------------------------------------------------------------ Room props
function Monitor() {
  const screen = useScreenTexture();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (Math.floor(t * 12) !== screen.texture.userData.frame) {
      screen.texture.userData.frame = Math.floor(t * 12);
      screen.draw(t);
    }
  });
  return (
    <group position={[0, -0.5, -0.55]}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.3, 16]} />
        <meshStandardMaterial color="#1a2130" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.02, 0.05]} castShadow>
        <boxGeometry args={[0.4, 0.03, 0.28]} />
        <meshStandardMaterial color="#1a2130" metalness={0.7} roughness={0.3} />
      </mesh>
      <RoundedBox args={[1.7, 1.0, 0.06]} radius={0.03} smoothness={3} position={[0, 0.72, 0]} castShadow>
        <meshStandardMaterial color="#12161f" metalness={0.6} roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0.72, 0.032]}>
        <planeGeometry args={[1.58, 0.88]} />
        <meshBasicMaterial map={screen.texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Frame({ position, size, color }: { position: [number, number, number]; size: [number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh>
        <planeGeometry args={[size[0] + 0.12, size[1] + 0.12]} />
        <meshStandardMaterial color="#0c1017" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
  );
}

// Second room the robot travels to: a multi-monitor workstation (same aesthetic).
function Workstation({ x }: { x: number }) {
  const screen = useScreenTexture();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (Math.floor(t * 10) !== screen.texture.userData.frame) {
      screen.texture.userData.frame = Math.floor(t * 10);
      screen.draw(t);
    }
  });
  const Mon = ({ pos, rot = 0, s = 1 }: { pos: [number, number, number]; rot?: number; s?: number }) => (
    <group position={pos} rotation={[0, rot, 0]} scale={s}>
      <RoundedBox args={[1.15, 0.72, 0.05]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color="#0f141d" metalness={0.6} roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[1.05, 0.62]} />
        <meshBasicMaterial map={screen.texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.5, 0]}>
        <boxGeometry args={[0.05, 0.28, 0.05]} />
        <meshStandardMaterial color="#0f141d" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
  return (
    <group position={[x, 0, 0]}>
      {/* desk */}
      <group position={[0, -0.5, -0.35]}>
        <RoundedBox args={[3.6, 0.1, 1.2]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#3a2f27" roughness={0.55} metalness={0.05} />
        </RoundedBox>
        {[[-1.6, 0.45], [1.6, 0.45], [-1.6, -0.45], [1.6, -0.45]].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, -0.15, lz]} castShadow>
            <boxGeometry args={[0.08, 0.3, 0.08]} />
            <meshStandardMaterial color="#20262f" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
      </group>
      {/* triple monitors on the desk */}
      <Mon pos={[-1.25, 0.08, -0.7]} rot={0.4} />
      <Mon pos={[0, 0.14, -0.85]} rot={0} s={1.1} />
      <Mon pos={[1.25, 0.08, -0.7]} rot={-0.4} />
      {/* wall monitors */}
      <Mon pos={[-1.0, 1.5, -2.9]} rot={0} />
      <Mon pos={[1.0, 1.5, -2.9]} rot={0} />
      {/* neon accent + light */}
      <mesh position={[0, 2.35, -3.24]}>
        <boxGeometry args={[1.8, 0.08, 0.04]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 1.2, 0.8]} intensity={9} distance={9} color={CYAN} />
      {/* corner plant */}
      <group position={[2.4, -0.5, -2.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.24, 0.2, 0.45, 18]} />
          <meshStandardMaterial color="#2a3140" roughness={0.8} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.14, 0.55 + (i % 2) * 0.16, Math.sin(a) * 0.14]} rotation={[0.5, a, 0.3]} castShadow>
              <boxGeometry args={[0.05, 0.7, 0.18]} />
              <meshStandardMaterial color={i % 2 ? "#2f7d4f" : "#367f56"} roughness={0.85} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

// Thumb: una miniatura enmarcada de un proyecto en la pantalla (textura de una
// URL con CORS; si falla queda un panel de color). Un único material con color
// explícito para que la imagen no se oscurezca al reutilizar React la instancia.
function Thumb({ url, position, kind }: { url: string; position: [number, number, number]; kind: "project" | "automation" }) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; if (alive) setTex(t); }, undefined, () => {});
    return () => { alive = false; };
  }, [url]);
  const w = 1.5;
  const h = 1.0;
  return (
    <group position={position}>
      <mesh castShadow>
        <planeGeometry args={[w + 0.1, h + 0.1]} />
        <meshStandardMaterial color="#04060b" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex ?? null} color={tex ? "#ffffff" : kind === "automation" ? "#152238" : "#1a2130"} toneMapped={false} />
      </mesh>
      {kind === "automation" && !tex && (
        <mesh position={[0, 0, 0.03]} rotation={[0, 0, -Math.PI / 2]}>
          <circleGeometry args={[0.1, 3]} />
          <meshBasicMaterial color={CYAN} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

// ScreenArch: la PANTALLA GIGANTE. Un backdrop oscuro con hasta 5 proyectos
// dispuestos en U invertida (arco). Las piezas que recibe son la "página" actual.
function ScreenArch({ pieces }: { pieces: GalleryPiece[] }) {
  const list = pieces.slice(0, 5);
  const N = list.length;
  const cy = 2.45;
  const Rx = 3.95;
  const Ry = 1.4;
  return (
    <group>
      {/* bisel */}
      <mesh position={[0, cy, -3.16]}>
        <planeGeometry args={[9.2, 5.3]} />
        <meshStandardMaterial color="#04060b" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* pantalla-backdrop */}
      <mesh position={[0, cy, -3.12]}>
        <planeGeometry args={[8.8, 4.9]} />
        <meshStandardMaterial color="#0a0e18" roughness={0.6} metalness={0.3} emissive="#0a1630" emissiveIntensity={0.5} />
      </mesh>
      {/* barra de neón inferior */}
      <mesh position={[0, cy - 2.5, -3.05]}>
        <boxGeometry args={[8.8, 0.05, 0.04]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      {/* proyectos en U invertida */}
      {list.map((p, i) => {
        const frac = N > 1 ? i / (N - 1) : 0.5;
        const ang = Math.PI * (1 - frac); // 180°→0° pasando por arriba
        const x = Math.cos(ang) * Rx;
        const y = cy + Math.sin(ang) * Ry;
        return <Thumb key={p.id} url={p.imageUrl} kind={p.kind} position={[x, y, -3.0]} />;
      })}
      <pointLight position={[0, cy, 1.8]} intensity={7} distance={8} color="#bfe0ff" />
    </group>
  );
}

// Gallery: la SALA del portafolio (museo oscuro, cerrada) con la PANTALLA GIGANTE.
// El robot se pone de espaldas mirándola.
function Gallery({ x, pieces }: { x: number; pieces: GalleryPiece[] }) {
  const WALL = "#23272f";
  return (
    <group position={[x, 0, 0]}>
      {/* ---- Enclosure (sala grande y CERRADA, ancha para llenar todo el
          encuadre — la FOV horizontal es amplia) ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.79, -0.6]} receiveShadow>
        <planeGeometry args={[15.5, 8]} />
        <meshStandardMaterial color="#15171c" roughness={0.2} metalness={0.5} />
      </mesh>
      {/* pared del fondo (donde va la pantalla) */}
      <mesh position={[0, 2.6, -3.22]} receiveShadow>
        <planeGeometry args={[15.5, 9.4]} />
        <meshStandardMaterial color={WALL} roughness={0.95} />
      </mesh>
      {/* pared izquierda (completa) */}
      <mesh position={[-7.5, 2.6, -0.7]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[5.5, 9.4]} />
        <meshStandardMaterial color="#1b1e25" roughness={0.95} />
      </mesh>
      {/* pared derecha con PUERTA: dos tramos con hueco a la altura por donde pasa
          el robot (z≈−0.3–1.55), para que cierre la vista sin que el robot la atraviese. */}
      <mesh position={[7.5, 2.6, -1.85]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[3.1, 9.4]} />
        <meshStandardMaterial color="#1b1e25" roughness={0.95} />
      </mesh>
      <mesh position={[7.5, 2.6, 2.25]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[1.4, 9.4]} />
        <meshStandardMaterial color="#1b1e25" roughness={0.95} />
      </mesh>
      {/* techo */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5.3, -0.7]}>
        <planeGeometry args={[15.5, 6.5]} />
        <meshStandardMaterial color="#101216" roughness={1} />
      </mesh>

      {/* ---- Pantalla gigante ---- */}
      <ScreenArch pieces={pieces} />

      {/* iluminación fría de museo */}
      <spotLight position={[0, 4.6, 1.5]} angle={0.9} penumbra={0.6} intensity={26} distance={12} color="#eaf4ff" />
    </group>
  );
}

// Room: TODA la decoración fija (suelos, paredes, muebles, las 4 salas).
// <group> agrupa meshes: mover/rotar el group mueve todo lo de dentro a la vez.
function Room({ pieces }: { pieces: GalleryPiece[] }) {
  const floorTex = useFloorTexture();
  return (
    <group>
      {/* Suelo de madera. Un plano tumbado: rotation x=−90° lo pone horizontal;
          position y=−0.8 lo baja a los "pies". planeGeometry args=[ancho, fondo].
          roughness 0..1 = mate(1)/brillante(0); metalness 0..1 = metálico. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial map={floorTex} color="#6b4a2c" roughness={0.8} metalness={0} />
      </mesh>

      {/* ---- Walls (corner), warm plaster. Back wall spans every room. ---- */}
      <mesh position={[3.5, 1.7, -3.3]} receiveShadow>
        <planeGeometry args={[52, 12]} />
        <meshStandardMaterial color="#4a4034" roughness={1} />
      </mesh>
      <mesh position={[-3.4, 1.7, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[26, 12]} />
        <meshStandardMaterial color="#433a2f" roughness={1} />
      </mesh>

      {/* ---- Wall decor (back wall) ---- */}
      <Frame position={[-1.4, 1.6, -3.28]} size={[0.9, 1.2]} color="#3b4a63" />
      <Frame position={[-0.35, 1.9, -3.28]} size={[0.7, 0.5]} color="#54407a" />
      <Frame position={[-0.35, 1.15, -3.28]} size={[0.7, 0.5]} color="#7a5540" />
      <mesh position={[1.4, 1.9, -3.26]}>
        <boxGeometry args={[1.4, 0.09, 0.04]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh position={[1.4, 1.55, -3.26]}>
        <boxGeometry args={[0.9, 0.06, 0.04]} />
        <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      {/* ---- Shelf with books (left wall) ---- */}
      <group position={[-3.36, 0.9, -1.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.06, 0.5]} />
          <meshStandardMaterial color="#3a2f27" roughness={0.6} />
        </mesh>
        {[-0.8, -0.5, -0.2, 0.1, 0.4].map((x, i) => (
          <mesh key={i} position={[x, 0.22, 0]} castShadow>
            <boxGeometry args={[0.08, 0.4, 0.32]} />
            <meshStandardMaterial color={["#3b4a63", "#7a5540", "#54407a", "#2f7d4f", "#b5482f"][i]} roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* ---- Rug ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.79, 0.6]} receiveShadow>
        <planeGeometry args={[4.4, 3.2]} />
        <meshStandardMaterial color="#171c28" roughness={1} />
      </mesh>

      {/* ---- Desk ---- */}
      <group position={[0, -0.5, -0.1]}>
        <RoundedBox args={[3.2, 0.1, 1.3]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#3a2f27" roughness={0.55} metalness={0.05} />
        </RoundedBox>
        {[[-1.45, 0.5], [1.45, 0.5], [-1.45, -0.5], [1.45, -0.5]].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.15, z]} castShadow>
            <boxGeometry args={[0.08, 0.3, 0.08]} />
            <meshStandardMaterial color="#20262f" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
      </group>

      <Monitor />

      <mesh position={[0, -0.44, 0.15]} rotation={[-0.05, 0, 0]} castShadow>
        <boxGeometry args={[0.9, 0.03, 0.32]} />
        <meshStandardMaterial color="#12161f" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0.95, -0.36, 0.2]} castShadow>
        <cylinderGeometry args={[0.09, 0.08, 0.18, 20]} />
        <meshStandardMaterial color={CYAN} roughness={0.4} />
      </mesh>
      <group position={[-1.15, -0.34, -0.25]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.12, 0.1, 0.18, 16]} />
          <meshStandardMaterial color="#c96b3f" roughness={0.8} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.sin(i) * 0.06, 0.2 + (i % 2) * 0.06, Math.cos(i) * 0.06]} rotation={[0.3 * i, i, 0]} castShadow>
            <boxGeometry args={[0.03, 0.28, 0.09]} />
            <meshStandardMaterial color="#2f7d4f" roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* ---- Floor lamp ---- */}
      <group position={[-2.6, 0, -2.4]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.0, 12]} />
          <meshStandardMaterial color="#20262f" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.78, 0]}>
          <cylinderGeometry args={[0.18, 0.22, 0.04, 20]} />
          <meshStandardMaterial color="#20262f" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 0.34, 20, 1, true]} />
          <meshStandardMaterial color={WARM} emissive={WARM} emissiveIntensity={1.4} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0.28, 0]} intensity={5} distance={5} color={WARM} />
      </group>

      {/* ---- Big corner plant ---- */}
      <group position={[2.6, -0.5, -2.3]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.5, 20]} />
          <meshStandardMaterial color="#2a3140" roughness={0.8} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = (i / 7) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.16, 0.6 + (i % 3) * 0.18, Math.sin(a) * 0.16]} rotation={[0.5, a, 0.3]} castShadow>
              <boxGeometry args={[0.06, 0.8, 0.2]} />
              <meshStandardMaterial color={i % 2 ? "#2f7d4f" : "#367f56"} roughness={0.85} />
            </mesh>
          );
        })}
      </group>

      {/* ---- Rooms the robot travels to ---- */}
      {/* Services: monitor workstation (right, same floor) */}
      <Workstation x={ROOMS.services.rx} />

      {/* Portfolio: gallery room with a giant carousel screen (left, same floor) */}
      <Gallery x={ROOMS.portfolio.rx} pieces={pieces} />

      {/* ===== Lower floor (Impact + Contact) ===== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8 + FLOOR2_Y, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial map={floorTex} color="#6b4a2c" roughness={0.8} metalness={0} />
      </mesh>
      <mesh position={[0, 1.7 + FLOOR2_Y, -3.3]} receiveShadow>
        <planeGeometry args={[40, 12]} />
        <meshStandardMaterial color="#433a2f" roughness={1} />
      </mesh>
      {/* warm fill so the lower floor isn't pitch black */}
      <pointLight position={[0, 1 + FLOOR2_Y, 3]} intensity={13} distance={16} color="#ffdcb0" />

      {/* Impact room (lower floor, left): a GARDEN with a river and trees. */}
      <group position={[ROOMS.impact.rx, FLOOR2_Y, 0]}>
        {/* grass ground (kept compact so it doesn't spill into the next room) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.5, -0.79, -0.6]} receiveShadow>
          <planeGeometry args={[9, 8]} />
          <meshStandardMaterial color="#3f6d3a" roughness={0.95} />
        </mesh>

        {/* river flowing front-to-back (perpendicular), with earthy banks */}
        <mesh rotation={[-Math.PI / 2, 0, 0.03]} position={[-1.9, -0.77, -0.8]} receiveShadow>
          <planeGeometry args={[1.5, 11]} />
          <meshStandardMaterial color="#1f7d94" emissive="#0d5266" emissiveIntensity={0.35} metalness={0.75} roughness={0.12} transparent opacity={0.9} />
        </mesh>
        {[-1, 1].map((s, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-1.9 + s * 0.95, -0.775, -0.8]}>
            <planeGeometry args={[0.5, 11]} />
            <meshStandardMaterial color="#5a4530" roughness={0.95} />
          </mesh>
        ))}
        {/* little wooden bridge across the river */}
        <group position={[-1.9, -0.66, 0.7]}>
          {[-0.5, -0.25, 0, 0.25, 0.5].map((z, i) => (
            <mesh key={i} position={[0, 0, z]} castShadow>
              <boxGeometry args={[2.1, 0.06, 0.18]} />
              <meshStandardMaterial color="#6b4a2c" roughness={0.85} />
            </mesh>
          ))}
        </group>

        {/* trees (trunk + low-poly canopy), kept back and to the sides */}
        {[
          [-4.2, -2.9, 1.25], [3.6, -2.9, 1.15], [-2.4, -2.6, 0.95],
          [4.4, -1.4, 1.0], [-4.8, -0.6, 0.85], [2.2, -2.7, 0.8],
        ].map(([x, z, s], i) => (
          <group key={i} position={[x, -0.8, z]} scale={s as number}>
            <mesh position={[0, 0.7, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.17, 1.4, 8]} />
              <meshStandardMaterial color="#6b4a2c" roughness={0.9} />
            </mesh>
            <mesh position={[0, 1.7, 0]} castShadow>
              <icosahedronGeometry args={[0.72, 0]} />
              <meshStandardMaterial color={i % 2 ? "#2f7d4f" : "#3f8a52"} roughness={0.85} flatShading />
            </mesh>
            <mesh position={[0.35, 2.1, 0.1]} castShadow>
              <icosahedronGeometry args={[0.5, 0]} />
              <meshStandardMaterial color="#489a5e" roughness={0.85} flatShading />
            </mesh>
            <mesh position={[-0.3, 2.05, -0.15]} castShadow>
              <icosahedronGeometry args={[0.45, 0]} />
              <meshStandardMaterial color="#367f56" roughness={0.85} flatShading />
            </mesh>
          </group>
        ))}

        {/* bushes */}
        {[[1.6, 0.3], [-1.7, 0.4], [2.4, -0.5], [-2.9, 0.7], [1.1, -0.3]].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.62, z]} scale={[1, 0.7, 1]} castShadow>
            <icosahedronGeometry args={[0.34 + (i % 2) * 0.1, 0]} />
            <meshStandardMaterial color={i % 2 ? "#3f8a52" : "#489a5e"} roughness={0.85} flatShading />
          </mesh>
        ))}

        {/* rocks along the river banks */}
        {[[-0.9, 1.9], [-2.9, -0.4], [-1.0, -2.9], [-2.85, 1.2]].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.68, z]} rotation={[0.2 * i, i, 0.1]} castShadow>
            <dodecahedronGeometry args={[0.24 + (i % 2) * 0.08]} />
            <meshStandardMaterial color="#6a6258" roughness={0.9} flatShading />
          </mesh>
        ))}

        {/* flowers scattered on the grass */}
        {Array.from({ length: 16 }, (_, i) => {
          const x = ((i * 71) % 90) / 10 - 4.5;
          const z = ((i * 53) % 30) / 10 - 3.2;
          const cols = ["#ff6b8a", "#ffd24f", "#c48bff", "#ff9350"];
          if (Math.abs(x) < 1 && z > -0.2) return null; // keep the robot's spot clear
          return (
            <mesh key={i} position={[x, -0.68, z]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshStandardMaterial color={cols[i % cols.length]} roughness={0.7} />
            </mesh>
          );
        })}

        {/* warm daylight + soft water glow */}
        <pointLight position={[0, 0.3, -1.2]} intensity={6} distance={8} color="#8fe4ff" />
        <pointLight position={[0, 2.4, 1.5]} intensity={11} distance={12} color="#fff0d0" />
      </group>

      {/* Contact room (lower floor, right): a reception desk + glowing sign */}
      <group position={[ROOMS.contact.rx, FLOOR2_Y, 0]}>
        <group position={[0, -0.5, -0.3]}>
          <RoundedBox args={[3, 0.9, 1.1]} radius={0.05} smoothness={3} position={[0, -0.15, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#20262f" roughness={0.5} metalness={0.3} />
          </RoundedBox>
          <RoundedBox args={[3.2, 0.1, 1.3]} radius={0.03} smoothness={3} position={[0, 0.35, 0]} castShadow>
            <meshStandardMaterial color="#3a2f27" roughness={0.55} />
          </RoundedBox>
        </group>
        <RoundedBox args={[2.4, 0.7, 0.06]} radius={0.06} smoothness={3} position={[0, 1.7, -3.22]}>
          <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1.8} toneMapped={false} />
        </RoundedBox>
        <pointLight position={[0, 1.4, 1]} intensity={9} distance={9} color={CYAN} />
        <group position={[-2.3, -0.5, -2.1]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.24, 0.2, 0.45, 18]} />
            <meshStandardMaterial color="#2a3140" roughness={0.8} />
          </mesh>
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.14, 0.5, Math.sin(a) * 0.14]} rotation={[0.5, a, 0.3]} castShadow>
                <boxGeometry args={[0.05, 0.7, 0.18]} />
                <meshStandardMaterial color={i % 2 ? "#2f7d4f" : "#367f56"} roughness={0.85} />
              </mesh>
            );
          })}
        </group>
      </group>

      <ContactShadows position={[0, -0.79, 0.4]} opacity={0.5} scale={7} blur={2.6} far={2.6} color="#000000" />
    </group>
  );
}

// --------------------------------------------------------------------- Robot
function Robot({ paused, progress, pointer, fromRoom, toRoom, blend }: { paused: boolean; progress?: RefObject<number>; pointer?: RefObject<{ x: number; y: number }> } & Travel) {
  const bot = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftPupil = useRef<THREE.Mesh>(null);
  const rightPupil = useRef<THREE.Mesh>(null);
  const antennaTip = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = paused ? 1 : progress?.current ?? 0;
    // Pointer viene de un listener global (window) para que NO lo bloqueen los
    // overlays de las secciones; state.pointer se congela cuando algo tapa el canvas.
    const px = paused ? 0 : pointer?.current.x ?? 0;
    const py = paused ? 0 : pointer?.current.y ?? 0;
    // Turn from working (back to us) to facing us as the tour nears the services
    // stop, then stay. Idle float throughout.
    const turn = easeInOut(smooth(0.04, 0.3, p));
    // Travel from wherever the bot is (a room, or the hub) to the target. It
    // acts as a guide: turns to face horizontal travel (services), descends
    // facing the camera for the lower floor (impact/contact).
    const fr = fromRoom?.current ?? null;
    const to = toRoom?.current ?? null;
    const b = blend?.current ?? 0;
    const de = easeInOut(b);
    const fromX = fr ? ROOMS[fr].rx : 0;
    const toX = to ? ROOMS[to].rx : 0;
    const fromY = fr ? ROOMS[fr].ry : 0;
    const toY = to ? ROOMS[to].ry : 0;
    const horizontal = Math.abs(toY - fromY) < 1; // ¿mismo piso? (hub↔servicios)
    // faceAmt: cuánto gira de perfil "de guía" (0 al empezar/llegar, 1 en medio).
    // Solo en viajes horizontales; al bajar (impact/contact) mira a cámara.
    const faceAmt = horizontal ? smooth(0.06, 0.2, b) * (1 - smooth(0.78, 0.98, b)) : 0;
    const faceDir = Math.sign(toX - fromX) || 1; // +1 va a la derecha, −1 a la izq.
    // roomAmt: 0 en el hub, 1 dentro de una sala → el robot (de ESPALDAS en el hero)
    // SE GIRA a mirarte al entrar en la sala. EXCEPCIÓN: en "portfolio" se queda de
    // espaldas, porque está mirando la pantalla gigante del carrusel.
    const facesCam = (r: RoomKey | null) => (r && r !== "portfolio" ? 1 : 0);
    const roomAmt = facesCam(fr) + (facesCam(to) - facesCam(fr)) * de;
    const turnEff = Math.max(turn, roomAmt); // gana el que más lo gire hacia cámara

    if (bot.current) {
      // rotación Y: PI (de espaldas) → 0 (de frente), + el giro de guía de perfil.
      bot.current.rotation.y = THREE.MathUtils.lerp(Math.PI, 0, turnEff) + faceAmt * faceDir * (Math.PI / 2);
      bot.current.position.x = fromX + (toX - fromX) * de; // desplazamiento lateral del viaje
      // altura: base (−0.35) + descenso del viaje + "respiración" (sin() sube/baja suave)
      bot.current.position.y = -0.35 + (fromY + (toY - fromY) * de) + (paused ? 0 : Math.sin(t * 1.4) * 0.03);
      bot.current.rotation.z = paused ? 0 : Math.sin(t * 0.9) * 0.012; // leve balanceo idle
    }
    // El seguimiento del ratón se activa según cuánto te MIRA el robot (turnEff),
    // no según el scroll: así también sigue el puntero dentro de las salas y en las
    // páginas deep-link (/services, /impact…), donde el robot te mira de frente.
    if (head.current) {
      // En la sala portfolio el robot mira hacia ARRIBA a la pantalla gigante
      // (no la postura "trabajando" cabizbaja ni el seguimiento del ratón).
      const inPortfolio = fr === "portfolio" || to === "portfolio";
      const workTilt = 0.16 * (1 - turnEff);
      const targetY = inPortfolio ? 0 : px * 0.5 * turnEff;
      const targetX = inPortfolio ? -0.16 : -py * 0.3 * turnEff + workTilt;
      head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, targetY, 0.1);
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, targetX, 0.1);
    }
    const pupilShift = (m: THREE.Mesh | null) => {
      if (!m) return;
      m.position.x = THREE.MathUtils.lerp(m.position.x, px * 0.03 * turnEff, 0.1);
      m.position.y = THREE.MathUtils.lerp(m.position.y, py * 0.02 * turnEff, 0.1);
    };
    pupilShift(leftPupil.current);
    pupilShift(rightPupil.current);
    if (antennaTip.current) {
      antennaTip.current.emissiveIntensity = 1.6 + (paused ? 0.4 : Math.sin(t * 3) * 0.6 + 0.6);
    }
  });

  const shell = <meshStandardMaterial color={SHELL} roughness={0.4} metalness={0.15} envMapIntensity={0.8} />;

  return (
    <group ref={bot} position={[0, -0.35, 0.55]} rotation={[0, Math.PI, 0]}>
      {/* torso */}
      <RoundedBox args={[1.2, 1.1, 0.7]} radius={0.16} smoothness={4} position={[0, 0.15, 0]} castShadow receiveShadow>
        {shell}
      </RoundedBox>
      <mesh position={[0, 0.2, 0.36]}>
        <circleGeometry args={[0.15, 32]} />
        <meshStandardMaterial color={JOINT} emissive={CYAN} emissiveIntensity={0.5} roughness={0.4} />
      </mesh>
      {/* back detail (what we see first) */}
      <RoundedBox args={[0.7, 0.8, 0.06]} radius={0.05} smoothness={3} position={[0, 0.18, -0.36]}>
        <meshStandardMaterial color={SHELL_DK} roughness={0.5} metalness={0.2} />
      </RoundedBox>
      {[-0.18, 0, 0.18].map((y, i) => (
        <mesh key={i} position={[0, 0.18 + y * 0.6, -0.4]}>
          <boxGeometry args={[0.44, 0.04, 0.02]} />
          <meshStandardMaterial color={JOINT} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.18, -0.41]}>
        <boxGeometry args={[0.04, 0.6, 0.02]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      {/* emissive core vent (within the body footprint) */}
      <mesh position={[0, -0.28, 0.34]}>
        <planeGeometry args={[0.5, 0.12]} />
        <meshStandardMaterial color={JOINT} emissive={CYAN} emissiveIntensity={0.7} roughness={0.4} toneMapped={false} />
      </mesh>

      {/* neck */}
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.16, 0.2, 0.22, 20]} />
        <meshStandardMaterial color={JOINT} roughness={0.5} metalness={0.4} />
      </mesh>

      {/* head */}
      <group ref={head} position={[0, 1.12, 0.02]}>
        <RoundedBox args={[0.98, 0.8, 0.7]} radius={0.2} smoothness={5} castShadow>
          {shell}
        </RoundedBox>
        <RoundedBox args={[0.8, 0.48, 0.12]} radius={0.1} smoothness={4} position={[0, -0.02, 0.33]}>
          <meshStandardMaterial color={JOINT} roughness={0.25} metalness={0.35} />
        </RoundedBox>
        {([-0.2, 0.2] as const).map((x, i) => (
          <group key={i} position={[x, 0.02, 0.39]}>
            <mesh>
              <circleGeometry args={[0.12, 32]} />
              <meshStandardMaterial color="#0a1120" roughness={0.2} />
            </mesh>
            <mesh ref={i === 0 ? leftPupil : rightPupil} position={[0, 0, 0.01]}>
              <circleGeometry args={[0.07, 32]} />
              <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2.4} toneMapped={false} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.22, 0.39]}>
          <planeGeometry args={[0.28, 0.03]} />
          <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {([-0.53, 0.53] as const).map((x, i) => (
          <mesh key={i} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 0.1, 20]} />
            <meshStandardMaterial color={JOINT} metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 0.49, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.24, 12]} />
          <meshStandardMaterial color={JOINT} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <sphereGeometry args={[0.06, 20, 20]} />
          <meshStandardMaterial ref={antennaTip} color={CYAN} emissive={CYAN} emissiveIntensity={2} toneMapped={false} />
        </mesh>
      </group>

      {/* arms at the sides */}
      {([-1, 1] as const).map((side, i) => (
        <group key={i}>
          <mesh position={[side * 0.6, 0.42, 0.04]}>
            <sphereGeometry args={[0.16, 18, 18]} />
            <meshStandardMaterial color={JOINT} roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[side * 0.72, 0.03, 0.05]} rotation={[0.12, 0, side * 0.12]}>
            <capsuleGeometry args={[0.12, 0.62, 8, 16]} />
            <meshStandardMaterial color={SHELL} roughness={0.4} metalness={0.15} envMapIntensity={0.8} />
          </mesh>
          <mesh position={[side * 0.78, -0.32, 0.08]} castShadow>
            <sphereGeometry args={[0.14, 20, 20]} />
            <meshStandardMaterial color={SHELL} roughness={0.4} metalness={0.15} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// AHORRO DE ENERGÍA: en vez de renderizar a los ~60fps del navegador, el Canvas
// va en modo "demand" y este ticker le pide un frame a un ritmo capado (FPS), y
// SOLO cuando `active` (canvas visible + pestaña en primer plano). Cuando no está
// activo no invalida nada → 0 trabajo de CPU/GPU. Baja el consumo ~40% mientras
// se ve y a 0 cuando no.
const FPS = 36;
function RenderTicker({ active }: { active: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = 0;
    const interval = 1000 / FPS;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last >= interval) {
        last = t;
        invalidate();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, invalidate]);
  return null;
}

// --------------------------------------------------------------------- Scene
export default function RobotScene({ progress, pieces = [], fromRoom, toRoom, blend }: { progress?: RefObject<number>; pieces?: GalleryPiece[] } & Travel) {
  const reduced = usePrefersReducedMotion();
  // Puntero normalizado (−1..1, y hacia arriba) leído a nivel de window, para que
  // el robot siga el ratón aunque los overlays de las secciones tapen el canvas.
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // AHORRO DE ENERGÍA: el render 3D es, de lejos, lo más caro de la página. Solo
  // dejamos correr el bucle de render cuando el canvas está EN PANTALLA y la
  // pestaña ACTIVA. Al bajar al footer o cambiar de pestaña se pausa por
  // completo (frameloop="never" → 0 trabajo de CPU/GPU) y se reanuda al volver.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    // Pausa solo cuando el canvas sale por completo de la vista (mientras se ve
    // algo, seguimos renderizando —capado— para no congelar contenido visible).
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  // Activo = canvas a la vista y pestaña en primer plano. El RenderTicker solo
  // pide frames cuando está activo (y a FPS capados), así que fuera de vista o en
  // segundo plano el render se detiene solo.
  const active = onScreen && tabVisible;

  return (
    <div ref={wrapRef} className="h-full w-full">
    <Canvas
      frameloop="demand"
      shadows
      dpr={[1, 1.8]}
      camera={{ position: WAYPOINTS[0].p.toArray(), fov: 42 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <RenderTicker active={active} />
      <color attach="background" args={["#100b07"]} />
      <fog attach="fog" args={["#100b07", 11, 26]} />

      <CameraRig progress={progress} paused={reduced} fromRoom={fromRoom} toRoom={toRoom} blend={blend} />

      <directionalLight
        position={[-4, 5, 3]}
        intensity={1.9}
        color="#fff1e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
      />
      <pointLight position={[0, 0.1, -0.4]} intensity={8} distance={5} color={CYAN} />
      <pointLight position={[3.5, 2, 2]} intensity={7} distance={14} color={BLUE} />
      <ambientLight intensity={0.4} />

      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2} color="#fff1e0" position={[-4, 3, 2]} scale={[4, 5, 1]} />
        <Lightformer intensity={1.2} color={CYAN} position={[3, 2, 3]} scale={[4, 4, 1]} />
        <Lightformer intensity={0.8} color="#ffffff" position={[0, 5, -3]} scale={[8, 3, 1]} />
      </Environment>

      <Room pieces={pieces} />
      <Robot paused={reduced} progress={progress} pointer={pointer} fromRoom={fromRoom} toRoom={toRoom} blend={blend} />
    </Canvas>
    </div>
  );
}
