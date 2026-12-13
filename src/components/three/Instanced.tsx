import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type V3 = [number, number, number];

/** Instanced spheres; positions/colours/scales are set from props every render (frame-driven). */
export const Spheres: React.FC<{ pos: V3[]; radius: number; color: (i: number) => THREE.Color; scale?: (i: number) => number; opacity?: number; roughness?: number; emissive?: string; emissiveIntensity?: number }> = ({ pos, radius, color, scale, opacity = 1, roughness = 0.3, emissive = "#000000", emissiveIntensity = 0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    pos.forEach((p, i) => {
      const s = scale ? scale(i) : 1;
      m.makeScale(s, s, s).setPosition(p[0], p[1], p[2]);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, color(i));
    });
    mesh.count = pos.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pos.length]} frustumCulled={false}>
      <sphereGeometry args={[radius, 28, 20]} />
      <meshStandardMaterial roughness={roughness} metalness={0.05} transparent={opacity < 1} opacity={opacity} emissive={emissive} emissiveIntensity={emissiveIntensity} />
    </instancedMesh>
  );
};

/** Instanced rods between point pairs. Pairs with alpha <= 0.01 are dropped. */
export const Rods: React.FC<{ segs: { a: V3; b: V3 }[]; radius: number; color: string; opacity?: number; max: number; additive?: boolean }> = ({ segs, radius, color, opacity = 1, max, additive = false }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), up: new THREE.Vector3(0, 1, 0), d: new THREE.Vector3(), s: new THREE.Vector3(), p: new THREE.Vector3() }), []);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const n = Math.min(max, segs.length);
    for (let i = 0; i < n; i++) {
      const { a, b } = segs[i];
      tmp.d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const len = tmp.d.length();
      tmp.q.setFromUnitVectors(tmp.up, tmp.d.normalize());
      tmp.p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      tmp.s.set(1, len, 1);
      tmp.m.compose(tmp.p, tmp.q, tmp.s);
      mesh.setMatrixAt(i, tmp.m);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, max]} frustumCulled={false}>
      <cylinderGeometry args={[radius, radius, 1, 10, 1, true]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false} blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </instancedMesh>
  );
};
