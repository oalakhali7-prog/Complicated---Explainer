import { useMemo } from "react";
import * as THREE from "three";

/** Text label drawn to a canvas texture (fonts are loaded before first frame). */
export const TextSprite: React.FC<{ text: string; color?: string; size?: number; position: [number, number, number]; opacity?: number; font?: string; weight?: number }> = ({ text, color = "#f4f1ea", size = 0.5, position, opacity = 1, font = "Space Grotesk", weight = 700 }) => {
  const { tex, aspect } = useMemo(() => {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    const px = 128;
    ctx.font = `${weight} ${px}px '${font}'`;
    const w = Math.ceil(ctx.measureText(text).width) + 40;
    c.width = w; c.height = px * 1.4;
    ctx.font = `${weight} ${px}px '${font}'`;
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 12;
    ctx.fillText(text, w / 2, c.height / 2);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return { tex: t, aspect: w / c.height };
  }, [text, color, font, weight]);
  return (
    <sprite position={position} scale={[size * aspect, size, 1]}>
      <spriteMaterial map={tex} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};
