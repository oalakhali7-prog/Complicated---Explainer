import "../../engine/fonts";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { SceneWindow } from "../../components/transitions/SceneWindow";
import { Captions } from "../../components/typography/Captions";
import { Vignette } from "../../components/effects/Backdrop";
import { CAPTIONS } from "./captions";
import { SCENES } from "./timeline";
import { P } from "./palette";
import { S1Sink } from "./S1Sink";
import { S2Molecules } from "./S2Molecules";
import { S3Expand } from "./S3Expand";
import { S4Iceberg } from "./S4Iceberg";
import { S5Lid, S6WhatIf, S7Fish } from "./Lake";

const COMPONENTS: Record<string, React.FC> = {
  "s1-sink": S1Sink, "s2-molecules": S2Molecules, "s3-expand": S3Expand, "s4-iceberg": S4Iceberg,
  "s5-lid": S5Lid, "s6-whatif": S6WhatIf, "s7-fish": S7Fish,
};

export const IceVideo: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => (
  <AbsoluteFill style={{ background: P.navy0 }}>
    {SCENES.map((s, i) => {
      const Comp = COMPONENTS[s.id];
      const last = i === SCENES.length - 1;
      return (
        <SceneWindow key={s.id} name={s.id} start={s.startFrame} end={s.endFrame} fadeIn={i === 0 ? 0 : 10} fadeOut={last ? 0 : 10}>
          <Comp />
        </SceneWindow>
      );
    })}
    <Vignette />
    <Captions captions={CAPTIONS} accent={P.accent} backing />
    {withAudio && <Audio src={staticFile("audio/ice-floats-mix.wav")} />}
  </AbsoluteFill>
);
