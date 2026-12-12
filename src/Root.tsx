import { Composition } from "remotion";
import { TechTest } from "./compositions/TechTest";
import { MicrowaveVideo } from "./scenes/microwave/composition";
import { DURATION, FPS } from "./scenes/microwave/timeline";
import { AncVideo } from "./scenes/anc/composition";
import { DURATION as ANC_DURATION, FPS as ANC_FPS } from "./scenes/anc/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Microwave" component={MicrowaveVideo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="NoiseCancelling" component={AncVideo} durationInFrames={ANC_DURATION} fps={ANC_FPS} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="TechTest" component={TechTest} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
