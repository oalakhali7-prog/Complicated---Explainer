import { S1Hook } from "./S1Hook";
import { S2Spectrum } from "./S2Spectrum";
import { S3Remote } from "./S3Remote";
import { S4Sensor } from "./S4Sensor";
import { S5Phones } from "./S5Phones";
import { S6Pixels } from "./S6Pixels";
import { S7Payoff } from "./S7Payoff";

export const SCENE_COMPONENTS: Record<string, React.FC> = {
  "s1-hook": S1Hook,
  "s2-spectrum": S2Spectrum,
  "s3-remote": S3Remote,
  "s4-sensor": S4Sensor,
  "s5-phones": S5Phones,
  "s6-pixels": S6Pixels,
  "s7-payoff": S7Payoff,
};
