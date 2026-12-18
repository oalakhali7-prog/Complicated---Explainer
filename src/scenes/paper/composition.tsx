import "../../engine/fonts";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { SceneWindow } from "../../components/transitions/SceneWindow";
import { Captions } from "../../components/typography/Captions";
import { Vignette } from "../../components/effects/Backdrop";
import { CAPTIONS } from "./captions";
import { SCENES } from "./timeline";
import { P } from "./palette";
import { S1Hook } from "./S1Hook";
import { S2Stuck } from "./S2Stuck";
import { S3Doubling } from "./S3Doubling";
import { S4Catch } from "./S4Catch";
import { S5Gallivan } from "./S5Gallivan";
import { S6Zoom } from "./S6Zoom";
import { S7Close } from "./S7Close";

const COMPONENTS: Record<string, React.FC> = {
  "s1-hook": S1Hook, "s2-stuck": S2Stuck, "s3-doubling": S3Doubling, "s4-catch": S4Catch,
  "s5-gallivan": S5Gallivan, "s6-zoom": S6Zoom, "s7-close": S7Close,
};

export const PaperVideo: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => (
  <AbsoluteFill style={{ background: P.bg0 }}>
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
    <Captions captions={CAPTIONS} accent={P.gold} />
    {withAudio && <Audio src={staticFile("audio/paper_mix.wav")} />}
  </AbsoluteFill>
);
