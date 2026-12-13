import { useMemo } from "react";
import * as THREE from "three";
import { isDark, N, QZ, roleOf } from "./qr";
import { TEAR } from "./damage";
import { seeded } from "../../engine/deterministic";
import { Q } from "./theme";

const SPAN = N + 2 * QZ; // 37 modules incl. quiet zone
export const UNIT = 0.1; // world units per module
const PX = 40; // texture px per module

export type FaceMode = "plain" | "message" | "backup";

const makeTexture = (mode: FaceMode) => {
  const c = document.createElement("canvas");
  c.width = c.height = SPAN * PX;
  const g = c.getContext("2d")!;
  g.fillStyle = Q.paper; g.fillRect(0, 0, c.width, c.height);
  // paper grain: deterministic speckle
  const rnd = seeded(7);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(120,100,70,${0.025 + rnd() * 0.04})`;
    g.fillRect(rnd() * c.width, rnd() * c.height, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  for (let r = 0; r < N; r++) for (let col = 0; col < N; col++) {
    const role = roleOf(r, col), dark = isDark(r, col);
    let fill: string | null = dark ? Q.ink : null;
    if (mode === "message") fill = role === "D" ? (dark ? "#d98a1c" : "#ffd79a") : dark ? (role === "E" || role === "R" ? "#d9d3c6" : Q.ink) : null;
    if (mode === "backup") fill = role === "E" || role === "R" ? (dark ? "#1f9e8f" : "#a9efe5") : dark ? "#d9d3c6" : null;
    if (!fill) continue;
    g.fillStyle = fill;
    g.fillRect((col + QZ) * PX, (r + QZ) * PX, PX + 0.5, PX + 0.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

/** Extruded paper from a polygon in module coords (y down); UVs map the card face. */
const makeGeometry = (poly: [number, number][]) => {
  const s = new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x, -y)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + QZ) / SPAN, (pos.getY(i) + N + QZ) / SPAN);
  uv.needsUpdate = true;
  geo.translate(-N / 2, N / 2, -0.14);
  geo.computeVertexNormals();
  return geo;
};

const OUTER: [number, number][] = [[-QZ, -QZ], [N + QZ, -QZ], [N + QZ, N + QZ], [-QZ, N + QZ]];
const MAIN: [number, number][] = [[-QZ, -QZ], [N + QZ, -QZ], ...TEAR.slice(0, -1), [-QZ, N + QZ]];

export type PieceXf = { pos: [number, number, number]; rot: [number, number, number]; opacity?: number };

const Paper: React.FC<{ geo: THREE.BufferGeometry; tex: THREE.Texture; xf?: PieceXf; pivot?: [number, number] }> = ({ geo, tex, xf, pivot = [0, 0] }) => {
  const mats = useMemo(() => [
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0, transparent: true }),
    new THREE.MeshStandardMaterial({ color: "#e4ddcd", roughness: 0.9, transparent: true }),
  ], [tex]);
  mats.forEach((m) => (m.opacity = xf?.opacity ?? 1));
  // rotate about the pivot (module coords)
  const px = (pivot[0] - N / 2) * UNIT, py = -(pivot[1] - N / 2) * UNIT;
  const p = xf?.pos ?? [0, 0, 0];
  return (
    <group position={[px + p[0], py + p[1], p[2]]} rotation={xf?.rot ?? [0, 0, 0]}>
      <mesh geometry={geo} material={mats} position={[-px, -py, 0]} />
    </group>
  );
};

/** The QR card in 3D. `torn`: split into main sheet + corner piece (transform `corner`). */
export const QRCard3D: React.FC<{ torn?: boolean; corner?: PieceXf; mode?: FaceMode; xf?: PieceXf }> = ({ torn = false, corner, mode = "plain", xf }) => {
  const tex = useMemo(() => makeTexture(mode), [mode]);
  const geos = useMemo(() => ({
    whole: makeGeometry(OUTER).scale(UNIT, UNIT, UNIT),
    main: makeGeometry(MAIN).scale(UNIT, UNIT, UNIT),
    corner: makeGeometry(TEAR).scale(UNIT, UNIT, UNIT),
  }), []);
  return (
    <group position={xf?.pos ?? [0, 0, 0]} rotation={xf?.rot ?? [0, 0, 0]}>
      {torn ? (
        <>
          <Paper geo={geos.main} tex={tex} xf={{ pos: [0, 0, 0], rot: [0, 0, 0], opacity: xf?.opacity }} />
          <Paper geo={geos.corner} tex={tex} xf={corner} pivot={[29, 29]} />
        </>
      ) : (
        <Paper geo={geos.whole} tex={tex} xf={{ pos: [0, 0, 0], rot: [0, 0, 0], opacity: xf?.opacity }} />
      )}
    </group>
  );
};

/** World position of a module coordinate on the flat, untransformed card face. */
export const moduleToWorld = (x: number, y: number): [number, number, number] => [(x - N / 2) * UNIT, -(y - N / 2) * UNIT, 0.001];
