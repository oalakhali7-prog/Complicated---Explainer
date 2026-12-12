import "../../engine/fonts";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { SceneWindow } from "../../components/transitions/SceneWindow";
import { Captions } from "../../components/typography/Captions";
import { Vignette } from "../../components/effects/Backdrop";
import { CAPTIONS } from "./captions";
import { SCENES } from "./timeline";
import { P } from "./palette";
import { S1Hook } from "./S1Hook";
import { S2Wave } from "./S2Wave";
import { S3Copy } from "./S3Copy";
import { S4Cancel } from "./S4Cancel";
import { S5Check } from "./S5Check";
import { S6Late } from "./S6Late";
import { S7High } from "./S7High";
import { S8Payoff } from "./S8Payoff";

const COMPONENTS: Record<string, React.FC> = {
  "s1-hook": S1Hook, "s2-wave": S2Wave, "s3-copy": S3Copy, "s4-cancel": S4Cancel,
  "s5-check": S5Check, "s6-late": S6Late, "s7-high": S7High, "s8-payoff": S8Payoff,
};

export const AncVideo: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => (
  <AbsoluteFill style={{ background: P.bgBottom }}>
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
    <Captions captions={CAPTIONS} accent={P.accent} />
    {withAudio && <Audio src={staticFile("audio/anc_mix.wav")} />}
  </AbsoluteFill>
);
