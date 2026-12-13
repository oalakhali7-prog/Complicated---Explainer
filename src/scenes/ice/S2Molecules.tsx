import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import * as THREE from "three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { WaterMolecule } from "../../components/three/WaterMolecule";
import { Spheres, Rods } from "../../components/three/Instanced";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY } from "../../config/brand";
import { clamp01, lerp, ramp, wobble } from "../../engine/deterministic";
import { A, LATTICE, V3 } from "./lattice";
import { P } from "./palette";
import { CUE } from "./timeline";

const S0 = 329 / 30; // scene start in seconds
const R_BALL = 0.3;
const { pts, bonds, liq, near, hi, zTop } = LATTICE;
const zMin = Math.min(...pts.map((p) => p[2]));

const eio = Easing.inOut(Easing.cubic);
const seg = (t: number, a: number, b: number, e = eio) => e(clamp01((t - a) / (b - a)));

/** Camera on a sphere around target: e = angle from the +z (crystal axis) view, az = turn about z. */
const orbit = (target: V3, d: number, e: number, az: number): V3 => [
  target[0] + d * Math.sin(e) * Math.sin(az),
  target[1] - d * Math.sin(e) * Math.cos(az),
  target[2] + d * Math.cos(e),
];

/** Scene 2 (10.95–37.4 s): liquid molecules tumble; freezing locks them into ice's open rings. */
export const S2Molecules: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps + S0; // absolute narration time

  // --- phases
  const crowdIn = seg(t, 15.9, 17.4);
  const moleculeOut = seg(t, 15.7, 16.6);
  const freezeStart = CUE.freezes - 0.3, freezeLen = 2.4;
  const freezeOf = (i: number) => {
    const lag = ((zTop - pts[i][2]) / (zTop - zMin)) * 0.55; // grows down from the surface
    return Easing.inOut(Easing.quad)(clamp01((t - freezeStart - lag * freezeLen) / (freezeLen * 0.45)));
  };
  const hiOn = seg(t, CUE.four - 0.3, CUE.four + 0.3) * (1 - seg(t, 31.6, 32.3));
  const ringOn = seg(t, CUE.rings, CUE.rings + 0.5);
  const honey = seg(t, CUE.honeycomb - 0.2, CUE.honeycomb + 0.6);
  const empty = seg(t, CUE.empty - 0.4, CUE.empty + 0.2);

  // --- positions
  const fr = pts.map((_, i) => freezeOf(i));
  const pos: V3[] = pts.map((p, i) => {
    const l = liq[i];
    const amp = 0.22;
    const w: V3 = [amp * wobble(t * 1.6, i * 3.1), amp * wobble(t * 1.6, i * 3.1 + 1), amp * wobble(t * 1.6, i * 3.1 + 2)];
    const v = 0.03; // ice molecules still jiggle in place, a little
    const wi: V3 = [v * Math.sin(t * 9 + i), v * Math.sin(t * 8 + i * 1.7), v * Math.sin(t * 10 + i * 2.3)];
    const k = fr[i];
    return [lerp(l[0] + w[0], p[0] + wi[0], k), lerp(l[1] + w[1], p[1] + wi[1], k), lerp(l[2] + w[2], p[2] + wi[2], k)];
  });

  // fleeting links in the liquid: they form and break over and over
  const grab = seg(t, CUE.grab - 0.4, CUE.grab + 0.4);
  const liquidLinks = near
    .filter(([a, b], k) => {
      if (fr[a] > 0.05 || fr[b] > 0.05) return false;
      const d = Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1], pos[a][2] - pos[b][2]);
      return d < 1.12 && Math.sin(t * 2.6 + k * 2.39) > 0.15;
    })
    .map(([a, b]) => ({ a: pos[a], b: pos[b] }));
  const iceBonds = bonds.filter(([a, b]) => fr[a] > 0.92 && fr[b] > 0.92);
  const hiBonds = bonds.filter(([a, b]) => a === hi || b === hi);

  // --- colours
  const cLiquid = useMemo(() => new THREE.Color("#4fb3e6"), []);
  const cIce = useMemo(() => new THREE.Color("#d9f3ff"), []);
  const cHi = useMemo(() => new THREE.Color("#ffd27a"), []);
  const tmpC = useMemo(() => new THREE.Color(), []);
  const colorOf = (i: number) => {
    tmpC.copy(cLiquid).lerp(cIce, fr[i]);
    if (i === hi) tmpC.lerp(cHi, hiOn);
    else tmpC.multiplyScalar(1 - 0.45 * hiOn);
    return tmpC;
  };

  // --- hexagon outlines (top layer), corner angles measured from the central ring
  const rings = useMemo(() => {
    // corners of the central channel, seen along the crystal axis (one per direction)
    const ring = pts.filter((p) => Math.abs(Math.hypot(p[0], p[1]) - A / Math.sqrt(3)) < 0.05);
    const angs = [...new Set(ring.map((p) => Math.round(Math.atan2(p[1], p[0]) * 1000) / 1000))].sort((a, b) => a - b);
    const rr = A / Math.sqrt(3);
    const centres: [number, number][] = [];
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const x = i * A + j * (A / 2), y = j * (A * Math.sqrt(3) / 2);
      if (Math.hypot(x, y) < 2.9) centres.push([x, y]);
    }
    return { angs, rr, centres };
  }, []);
  const hexSegs = (cx: number, cy: number, z: number) =>
    rings.angs.map((a, k) => {
      const b = rings.angs[(k + 1) % rings.angs.length];
      return { a: [cx + rings.rr * Math.cos(a), cy + rings.rr * Math.sin(a), z] as V3, b: [cx + rings.rr * Math.cos(b), cy + rings.rr * Math.sin(b), z] as V3 };
    });
  const zRing = zTop + 0.45; // drawn just above the top atoms so it reads as an outline
  const centreRing = hexSegs(0, 0, zRing);
  const otherRings = rings.centres.filter(([x, y]) => Math.hypot(x, y) > 0.1).flatMap(([x, y]) => hexSegs(x, y, zRing));

  // --- camera
  const hp = pts[hi];
  const pullOut = seg(t, 15.9, 18.2);
  const toHi = seg(t, CUE.four - 1.0, CUE.four + 0.6) * (1 - seg(t, 31.2, 33.0));
  const toTop = seg(t, 31.0, 33.4);
  const target: V3 = [lerp(lerp(hp[0], 0, pullOut), hp[0], toHi) * (1 - toTop), lerp(lerp(hp[1], 0, pullOut), hp[1], toHi) * (1 - toTop), lerp(lerp(hp[2], 0.1, pullOut), hp[2], toHi) * (1 - toTop) + 0.1 * toTop];
  const dist = lerp(lerp(lerp(4.2, 22, pullOut), 13, toHi), 25, toTop) - 1.2 * seg(t, 33.4, 37.4);
  const elev = lerp(1.15, 0, toTop);
  const az = lerp(-0.35 + 0.05 * (t - S0), 0.25, 0) * (1 - toTop);
  const camPos = orbit(target, dist, elev, az);
  const fov = lerp(34, 26, toTop);

  // close-up molecule (same molecule as ball `hi`), turning slowly
  const molOpacity = 1 - moleculeOut;

  // titles
  const title = t < 16.6 ? "One water molecule" : t < CUE.freezes - 0.2 ? "Liquid water" : t < CUE.four - 0.5 ? "Freezing…" : t < 31.6 ? "4 neighbours each" : t < CUE.empty - 0.4 ? "Six-sided rings" : "Empty space";
  const titleColor = t > CUE.freezes - 0.2 ? P.ice : P.text;

  return (
    <AbsoluteFill>
      <Backdrop top={t > 26 ? "#10304a" : "#0f2337"} bottom={P.navy0} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 50% at 50% 45%, rgba(159,231,255,0.10), rgba(0,0,0,0) 70%)", opacity: seg(t, 25.8, 28) }} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={camPos} target={target} fov={fov} />
        <StudioEnvironment intensity={0.5} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-6, -4, 12]} intensity={2.0} color="#eef6ff" />
        <directionalLight position={[6, 8, -4]} intensity={1.2} color="#6fd0ff" />
        {molOpacity > 0.01 && (
          <group position={hp} scale={0.62}>
            <WaterMolecule rotationZ={0.4 + (t - S0) * 0.25} rotationY={-0.3 + Math.sin(t * 0.6) * 0.3} scale={1} />
          </group>
        )}
        {crowdIn > 0 && (
          <Spheres pos={pos} radius={R_BALL} color={colorOf} scale={(i) => (i === hi ? lerp(1.7, 1, crowdIn) : crowdIn) * (i === hi ? 1 + 0.25 * hiOn : 1 - 0.4 * hiOn)} roughness={0.25} />
        )}
        {crowdIn > 0 && <Rods segs={liquidLinks} radius={0.035} color="#9fe7ff" opacity={(0.25 + 0.4 * grab) * crowdIn} max={near.length} />}
        <Rods segs={iceBonds.map(([a, b]) => ({ a: pos[a], b: pos[b] }))} radius={0.06} color="#bdefff" opacity={0.75 * (1 - 0.5 * hiOn)} max={bonds.length} />
        {hiOn > 0 && <Rods segs={hiBonds.map(([a, b]) => ({ a: pos[a], b: pos[b] }))} radius={0.1} color="#ffd27a" opacity={hiOn} max={4} additive />}
        {ringOn > 0 && <Rods segs={centreRing} radius={0.07} color="#ffd27a" opacity={ringOn} max={6} additive />}
        {honey > 0 && <Rods segs={otherRings} radius={0.045} color="#9fe7ff" opacity={0.6 * honey} max={otherRings.length} additive />}
        {empty > 0 && (
          <mesh position={[0, 0, zTop + 0.5]} scale={0.9 + 0.08 * Math.sin(t * 5)}>
            <ringGeometry args={[0.42, 0.5, 48]} />
            <meshBasicMaterial color="#ffd27a" transparent opacity={0.9 * empty} depthWrite={false} toneMapped={false} />
          </mesh>
        )}
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 220, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 76, color: titleColor, textShadow: "0 3px 20px rgba(0,0,0,0.8)" }}><span style={{ background: "rgba(5,13,23,0.6)", padding: "4px 26px", borderRadius: 18 }}>{title}</span></div>
      <Tag top={345} opacity={crowdIn}>Simplified model · 1 ball = 1 molecule</Tag>
    </AbsoluteFill>
  );
};
