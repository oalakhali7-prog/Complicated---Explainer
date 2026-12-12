import { Composition } from "remotion";
import { TechTest } from "./compositions/TechTest";
import { MicrowaveVideo } from "./scenes/microwave/composition";
import { DURATION, FPS } from "./scenes/microwave/timeline";
import { RemoteVideo } from "./scenes/remote/composition";
import { DURATION as R_DURATION, FPS as R_FPS } from "./scenes/remote/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="RemoteInfrared" component={RemoteVideo} durationInFrames={R_DURATION} fps={R_FPS} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="Microwave" component={MicrowaveVideo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="TechTest" component={TechTest} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
