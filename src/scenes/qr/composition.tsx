import "../../engine/fonts";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { SceneWindow } from "../../components/transitions/SceneWindow";
import { Captions } from "../../components/typography/Captions";
import { Vignette } from "../../components/effects/Backdrop";
import { CAPTIONS } from "./captions";
import { SCENES } from "./timeline";
import { REGISTRY } from "./registry";

export const QRVideo: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => (
  <AbsoluteFill style={{ background: "#0b1220" }}>
    {SCENES.map((s, i) => {
      const Comp = REGISTRY[s.id] ?? (() => null);
      const last = i === SCENES.length - 1;
      return (
        <SceneWindow key={s.id} name={s.id} start={s.startFrame} end={s.endFrame} fadeIn={i === 0 ? 0 : 10} fadeOut={last ? 0 : 10}>
          <Comp />
        </SceneWindow>
      );
    })}
    <Vignette />
    <Captions captions={CAPTIONS} />
    {withAudio && <Audio src={staticFile("audio/qr-mix.wav")} />}
  </AbsoluteFill>
);
