import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { clamp01, lerp, seeded } from "../../engine/deterministic";
import { P } from "./palette";
import { CUE } from "./timeline";

const S0 = 1404 / 30;
const FOV = 44, PITCH = 0.12; // camera looks slightly down: horizon sits above centre
const seg = (t: number, a: number, b: number) => Easing.inOut(Easing.cubic)(clamp01((t - a) / (b - a)));

/** Lumpy radial surface r(dir) built from a few seeded sine lobes. */
const radius = (x: number, y: number, z: number, lobes: number[][]) => {
  let r = 1;
  for (const [ax, ay, az, k, ph, amp] of lobes) r += amp * Math.sin(k * (ax * x + ay * y + az * z) + ph);
  return r;
};

const useBerg = () =>
  useMemo(() => {
    const rnd = seeded(4242);
    const lobes = Array.from({ length: 9 }, () => {
      const v = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
      return [v.x, v.y, v.z, 1.5 + rnd() * 3, rnd() * 6.28, 0.05 + rnd() * 0.07];
    });
    const SX = 1.7, SY = 2.1, SZ = 1.5;
    const g = new THREE.IcosahedronGeometry(1, 5);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i).normalize();
      const r = radius(v.x, v.y, v.z, lobes);
      p.setXYZ(i, v.x * r * SX, v.y * r * SY, v.z * r * SZ);
    }
    g.computeVertexNormals();
    // Waterline so that ~1/10 of the volume is above it (deterministic sampling).
    const s = seeded(7); const ys: number[] = [];
    while (ys.length < 30000) {
      const x = s() * 2 - 1, y = s() * 2 - 1, z = s() * 2 - 1, L = Math.hypot(x, y, z);
      if (L > 1.3 || L === 0) continue;
      if (L < radius(x / L, y / L, z / L, lobes)) ys.push(y * SY);
    }
    ys.sort((a, b) => a - b);
    const water = ys[Math.floor(ys.length * 0.9)];
    return { g, water };
  }, []);

const Clipping: React.FC = () => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => { gl.localClippingEnabled = true; }, [gl]);
  return null;
};

/** Scene 4 (46.8–51.95 s): about one tenth of an iceberg sticks out of the water. */
export const S4Iceberg: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps + S0;
  const { g, water } = useBerg();
  const above = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)], []);
  const below = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)], []);
  const spin = 0.4 + (t - S0) * 0.08;
  const dist = lerp(11.5, 10.2, seg(t, S0, 52));
  // Horizon screen position for a camera at the waterline pitched down by PITCH.
  const horizonY = height / 2 - (height / 2) * (Math.tan(PITCH) / Math.tan((FOV * Math.PI) / 360));
  const lblTop = seg(t, CUE.tenth - 0.3, CUE.tenth + 0.3);
  const lblBot = seg(t, CUE.below - 0.6, CUE.below);
  const bob = 0.04 * Math.sin(t * 1.3);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #0a1a2b 0px, #1d4061 ${horizonY}px, #0d5a85 ${horizonY}px, #072a45 ${horizonY + 380}px, #03101c ${height}px)` }} />
      <ThreeCanvas width={width} height={height}>
        <Clipping />
        <CameraRig position={[0, 0.0001, dist]} target={[0, -dist * Math.tan(PITCH), 0]} fov={FOV} />
        <StudioEnvironment intensity={0.6} />
        <ambientLight intensity={0.3} />
        <directionalLight position={[-5, 6, 6]} intensity={2.2} color="#f2f8ff" />
        <directionalLight position={[6, 1, -3]} intensity={1.2} color="#7fd4ff" />
        <group position={[0, -water + bob, -1.5]} rotation={[0, spin, 0]}>
          {/* clipping planes are in world space; the group's y offset puts the waterline at y = 0 */}
          <mesh geometry={g}><meshStandardMaterial color="#f4fbff" roughness={0.45} emissive="#9fdcff" emissiveIntensity={0.08} clippingPlanes={above} flatShading /></mesh>
          <mesh geometry={g}><meshStandardMaterial color="#5fb4e0" roughness={0.5} emissive="#0d4f7a" emissiveIntensity={0.5} clippingPlanes={below} transparent opacity={0.8} flatShading /></mesh>
        </group>
        {/* water surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#1b5f8c" transparent opacity={0.35} roughness={0.1} metalness={0.3} depthWrite={false} /></mesh>
      </ThreeCanvas>
      {/* waterline highlight */}
      <div style={{ position: "absolute", top: horizonY - 1, left: 0, right: 0, height: 3, background: "rgba(220,245,255,0.55)" }} />
      <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 72, color: P.text, textShadow: "0 2px 14px rgba(0,0,0,0.8)" }}>An iceberg</div>
      <div style={{ position: "absolute", top: horizonY - 150, right: 60, textAlign: "right", opacity: lblTop, textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: P.frost }}>≈ 1/10</div>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 40, color: P.frost }}>above water</div>
      </div>
      <div style={{ position: "absolute", top: horizonY + 300, left: 60, opacity: lblBot, textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: P.ice }}>≈ 9/10</div>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 40, color: P.ice }}>below water</div>
      </div>
    </AbsoluteFill>
  );
};
