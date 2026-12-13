import { CELLS, N, QZ } from "./qr";
import { Q } from "./theme";

export type CellStyle = { fill: string; opacity?: number; scale?: number; glow?: string } | null;

/** Grid geometry on screen: the card (incl. quiet zone) is SIZE px wide, centred at (CX, CY). */
export const GRID = { CX: 540, CY: 800, SIZE: 777 };
export const MOD = GRID.SIZE / (N + 2 * QZ);
/** Screen position of a module coordinate (x = column, y = row; may be fractional). */
export const toScreen = (x: number, y: number) => [GRID.CX - GRID.SIZE / 2 + (x + QZ) * MOD, GRID.CY - GRID.SIZE / 2 + (y + QZ) * MOD] as const;

/**
 * Flat QR card drawn in SVG, in module coordinates. `cell` styles each module
 * (null = draw nothing: the paper shows). `paper` = colour of the card.
 * `under` / `over` are SVG children drawn in module coordinates.
 */
export const QRGrid: React.FC<{
  cell: (r: number, c: number) => CellStyle;
  paper?: string; paperOpacity?: number; rotate?: number; tiltX?: number; tiltY?: number; scale?: number;
  under?: React.ReactNode; over?: React.ReactNode; clipPath?: string;
}> = ({ cell, paper = Q.paper, paperOpacity = 1, rotate = 0, tiltX = 0, tiltY = 0, scale = 1, under, over, clipPath }) => {
  const span = N + 2 * QZ;
  return (
    <div style={{ position: "absolute", left: GRID.CX - GRID.SIZE / 2, top: GRID.CY - GRID.SIZE / 2, width: GRID.SIZE, height: GRID.SIZE, perspective: 2400 }}>
      <svg width={GRID.SIZE} height={GRID.SIZE} viewBox={`${-QZ} ${-QZ} ${span} ${span}`} overflow="visible"
        style={{ transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotate(${rotate}deg) scale(${scale})`, overflow: "visible", filter: "drop-shadow(0 26px 40px rgba(0,0,0,0.45))" }}>
        <g clipPath={clipPath}>
          <rect x={-QZ} y={-QZ} width={span} height={span} rx={1.2} fill={paper} opacity={paperOpacity} />
          {under}
          {CELLS.map(([r, c]) => {
            const s = cell(r, c);
            if (!s || (s.opacity ?? 1) <= 0.001) return null;
            const k = s.scale ?? 1, pad = (1 - k) / 2;
            return <rect key={r * N + c} x={c + pad} y={r + pad} width={k + 0.02} height={k + 0.02} rx={k < 1 ? 0.18 : 0} fill={s.fill} opacity={s.opacity ?? 1} style={s.glow ? { filter: `drop-shadow(0 0 0.35px ${s.glow})` } : undefined} />;
          })}
          {over}
        </g>
      </svg>
    </div>
  );
};
