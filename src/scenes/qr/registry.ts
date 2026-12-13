import { S1Tear } from "./S1Tear";
import { S2Pieces } from "./S2Pieces";
import { S3Total } from "./S3Total";
import { S4Layout } from "./S4Layout";
import { S5Damage } from "./S5Damage";
import { S6Thirty } from "./S6Thirty";
import { S7Corners } from "./S7Corners";
import { S8Logo } from "./S8Logo";
import { S9Payoff } from "./S9Payoff";

export const REGISTRY: Record<string, React.FC> = {
  "s1-tear": S1Tear, "s2-pieces": S2Pieces, "s3-total": S3Total, "s4-layout": S4Layout, "s5-damage": S5Damage,
  "s6-thirty": S6Thirty, "s7-corners": S7Corners, "s8-logo": S8Logo, "s9-payoff": S9Payoff,
};
