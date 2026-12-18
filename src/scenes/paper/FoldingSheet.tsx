import { P } from "./palette";

/** World size (x, z) of the sheet after k folds that alternate x, z, x, z… */
export const sheetDims = (k: number, W: number, D: number) => {
  let x = W, z = D;
  for (let i = 0; i < k; i++) { if (i % 2 === 0) x /= 2; else z /= 2; }
  return { x, z };
};

const Layer: React.FC<{ w: number; dpt: number; d: number; x: number; y: number; i: number }> = ({ w, dpt, d, x, y, i }) => (
  <mesh position={[x, y, 0]}>
    <boxGeometry args={[w, d * 0.78, dpt]} />
    <meshStandardMaterial color={i % 2 ? P.paperShade : P.paper} roughness={0.85} metalness={0} />
  </mesh>
);

/**
 * A stack of paper that has been folded k times, plus fold k+1 in progress (p in 0..1).
 * Folds alternate direction. The moving half swings over a hinge at the top of the
 * stack: a rigid-hinge simplification of a real fold.
 */
export const FoldingSheet: React.FC<{ k: number; p: number; W: number; D: number; d: number }> = ({ k, p, W, D, d }) => {
  const N = Math.pow(2, k);
  const { x: X, z: Z } = sheetDims(k, W, D);
  const alongX = k % 2 === 0;
  const w = alongX ? X : Z; // local width being folded
  const dpt = alongX ? Z : X;
  const H = N * d;
  const theta = Math.PI * p;
  const shift = (w / 4) * p;
  const ys = Array.from({ length: N }, (_, i) => (i + 0.5) * d);
  return (
    <group rotation={[0, alongX ? 0 : -Math.PI / 2, 0]} position={[0, -H * (1 + p) / 2, 0]}>
      <group position={[shift, 0, 0]}>
        {p <= 0
          ? ys.map((y, i) => <Layer key={i} i={i} w={w} dpt={dpt} d={d} x={0} y={y} />)
          : (
            <>
              {ys.map((y, i) => <Layer key={`l${i}`} i={i} w={w / 2} dpt={dpt} d={d} x={-w / 4} y={y} />)}
              <group position={[0, H, 0]} rotation={[0, 0, theta]}>
                {ys.map((y, i) => <Layer key={`r${i}`} i={i + 1} w={w / 2} dpt={dpt} d={d} x={w / 4} y={y - H} />)}
              </group>
            </>
          )}
      </group>
    </group>
  );
};

