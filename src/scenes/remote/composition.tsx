import "../../engine/fonts";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { SceneWindow } from "../../components/transitions/SceneWindow";
import { Captions } from "../../components/typography/Captions";
import { Vignette } from "../../components/effects/Backdrop";
import { CAPTIONS } from "./captions";
import { SCENES } from "./timeline";
import { P } from "./palette";
import { SCENE_COMPONENTS } from "./registry";

export const RemoteVideo: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => (
  <AbsoluteFill style={{ background: P.bgBottom }}>
    {SCENES.map((s, i) => {
      const Comp = SCENE_COMPONENTS[s.id] ?? (() => null);
      const last = i === SCENES.length - 1;
      return (
        <SceneWindow key={s.id} name={s.id} start={s.startFrame} end={s.endFrame} fadeIn={i === 0 ? 0 : 10} fadeOut={last ? 0 : 10}>
          <Comp />
        </SceneWindow>
      );
    })}
    <Vignette />
    <Captions captions={CAPTIONS} accent={P.accent} />
    {withAudio && <Audio src={staticFile("audio/remote_mix.wav")} />}
  </AbsoluteFill>
);
