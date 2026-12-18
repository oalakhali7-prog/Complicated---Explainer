import { Composition } from "remotion";
import { TechTest } from "./compositions/TechTest";
import { MicrowaveVideo } from "./scenes/microwave/composition";
import { DURATION, FPS } from "./scenes/microwave/timeline";
import { PaperVideo } from "./scenes/paper/composition";
import { DURATION as P_DUR, FPS as P_FPS } from "./scenes/paper/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PaperFolding" component={PaperVideo} durationInFrames={P_DUR} fps={P_FPS} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="Microwave" component={MicrowaveVideo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="TechTest" component={TechTest} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
