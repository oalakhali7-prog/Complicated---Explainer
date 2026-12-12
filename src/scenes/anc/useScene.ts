import { useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES } from "./timeline";

/** Local frame, video time (s) and a helper mapping a video-time cue to a local frame. */
export const useScene = (id: string) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`unknown scene ${id}`);
  const at = (sec: number) => Math.round(sec * fps) - s.startFrame;
  const T = (f + s.startFrame) / fps; // absolute video time
  return { f, fps, width, height, at, T, start: s.startFrame, len: s.endFrame - s.startFrame };
};
