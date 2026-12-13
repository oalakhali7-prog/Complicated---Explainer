import { Composition } from "remotion";
import { TechTest } from "./compositions/TechTest";
import { MicrowaveVideo } from "./scenes/microwave/composition";
import { DURATION, FPS } from "./scenes/microwave/timeline";
import { IceVideo } from "./scenes/ice/composition";
import { DURATION as ICE_DURATION } from "./scenes/ice/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Microwave" component={MicrowaveVideo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="IceFloats" component={IceVideo} durationInFrames={ICE_DURATION} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="TechTest" component={TechTest} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
