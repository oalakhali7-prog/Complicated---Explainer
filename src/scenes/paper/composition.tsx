import "../../engine/fonts";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { SceneWindow } from "../../components/transitions/SceneWindow";
import { Captions } from "../../components/typography/Captions";
import { Vignette } from "../../components/effects/Backdrop";
import { CAPTIONS } from "./captions";
import { SCENES } from "./timeline";
import { P } from "./palette";
import { S1Hook } from "./S1Hook";
import { S2Thin } from "./S2Thin";
import { S3Fold } from "./S3Fold";
import { S4Tower } from "./S4Tower";
import { S5Halve } from "./S5Halve";
import { S6Block } from "./S6Block";
import { S7Curve } from "./S7Curve";
import { S8Record } from "./S8Record";
import { S9Payoff } from "./S9Payoff";

const COMPONENTS: Record<string, React.FC> = {
  "s1-hook": S1Hook, "s2-thin": S2Thin, "s3-fold": S3Fold, "s4-tower": S4Tower, "s5-halve": S5Halve,
  "s6-block": S6Block, "s7-curve": S7Curve, "s8-record": S8Record, "s9-payoff": S9Payoff,
};

export const PaperVideo: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => (
  <AbsoluteFill style={{ background: P.ink0 }}>
    {SCENES.map((s, i) => {
      const Comp = COMPONENTS[s.id];
      const last = i === SCENES.length - 1;
      return (
        <SceneWindow key={s.id} name={s.id} start={s.startFrame} end={s.endFrame} fadeIn={i === 0 ? 0 : 8} fadeOut={last ? 0 : 8}>
          <Comp />
        </SceneWindow>
      );
    })}
    <Vignette />
    <Captions captions={CAPTIONS} accent={P.gold} />
    {withAudio && <Audio src={staticFile("audio/paper_mix.wav")} />}
  </AbsoluteFill>
);
