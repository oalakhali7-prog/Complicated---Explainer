import { useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES } from "./timeline";

/** Local frame, global narration time, and a narration-second → local-frame converter for a scene. */
export const useScene = (id: string) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = SCENES.find((x) => x.id === id)!;
  const t = (f + s.startFrame) / fps;
  const at = (sec: number) => Math.round(sec * fps) - s.startFrame;
  return { f, t, at, fps, width, height, len: s.endFrame - s.startFrame };
};
