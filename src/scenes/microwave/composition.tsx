import "../../engine/fonts";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { SceneWindow } from "../../components/transitions/SceneWindow";
import { Captions } from "../../components/typography/Captions";
import { Vignette } from "../../components/effects/Backdrop";
import { CAPTIONS } from "./captions";
import { SCENES } from "./timeline";
import { S1Hook } from "./S1Hook";
import { S2Spectrum } from "./S2Spectrum";
import { S3Molecule } from "./S3Molecule";
import { S4Field } from "./S4Field";
import { S5Depth } from "./S5Depth";
import { S6Standing } from "./S6Standing";
import { S7Payoff } from "./S7Payoff";

const COMPONENTS: Record<string, React.FC> = {
  "s1-hook": S1Hook, "s2-spectrum": S2Spectrum, "s3-molecule": S3Molecule, "s4-field": S4Field,
  "s5-depth": S5Depth, "s6-standing": S6Standing, "s7-payoff": S7Payoff,
};

export const MicrowaveVideo: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => (
  <AbsoluteFill style={{ background: "#07090c" }}>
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
    <Captions captions={CAPTIONS} />
    {withAudio && <Audio src={staticFile("audio/mix.wav")} />}
  </AbsoluteFill>
);
