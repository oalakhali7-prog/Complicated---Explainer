import { Composition } from "remotion";
import { TechTest } from "./compositions/TechTest";
import { MicrowaveVideo } from "./scenes/microwave/composition";
import { DURATION, FPS } from "./scenes/microwave/timeline";
import { PaperVideo } from "./scenes/paper/composition";
import * as PaperTL from "./scenes/paper/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Microwave" component={MicrowaveVideo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="Paper" component={PaperVideo} durationInFrames={PaperTL.DURATION} fps={PaperTL.FPS} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="TechTest" component={TechTest} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
