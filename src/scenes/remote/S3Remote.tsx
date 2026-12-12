import { AbsoluteFill, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { FONT_TEXT } from "../../config/brand";
import { lerp, ramp } from "../../engine/deterministic";
import { CODES, IRRings, Remote, TV, bitAt } from "./parts";
import { P } from "./palette";
import { CUE } from "./timeline";
import { Title } from "./Title";
import { useScene } from "./util";

const REMOTE_POS: [number, number, number] = [0, -0.75, 1.4];
const TILT = -0.87;
const SCALE = 0.8;
const LED: [number, number, number] = [0, REMOTE_POS[1] + 1.48 * Math.cos(-TILT) + 0.05, REMOTE_POS[2] - 1.48 * Math.sin(-TILT)];
const TV_POS: [number, number, number] = [0, 2.75, -1.2];
const SENSOR: [number, number, number] = [0, TV_POS[1] - 1.25, TV_POS[2] + 0.12];
const VOLUME_AT = CUE.pattern; // second button press

/** Scene 3 (29.45–40.2 s): the remote blinks an infrared code; the TV's sensor reads it. */
export const S3Remote: React.FC = () => {
  const { f, t, at, width, height } = useScene("s3-remote");
  const pull = ramp(f, at(CUE.onlyIR) - 10, at(CUE.eachButton) + 10, Easing.inOut(Easing.cubic));
  const cam: [number, number, number] = [lerp(1.6, 1.3, pull), lerp(1.2, 1.3, pull), lerp(4.6, 11.6, pull)];
  const tgt: [number, number, number] = [0, lerp(0.15, 1.75, pull), lerp(0.6, 0, pull)];
  const ledRing = ramp(f, at(CUE.tinyLight), at(CUE.tinyLight) + 12) * (1 - ramp(f, at(CUE.onlyIR) + 10, at(CUE.onlyIR) + 24));
  const rings = ramp(f, at(CUE.onlyIR) - 4, at(CUE.onlyIR) + 8);
  const strip = ramp(f, at(CUE.eachButton), at(CUE.eachButton) + 14);
  const isVol = t >= VOLUME_AT;
  const code = isVol ? CODES.volume : CODES.power;
  const press = isVol ? ramp(f, at(VOLUME_AT) - 3, at(VOLUME_AT) + 3) : ramp(f, at(CUE.onlyIR) - 6, at(CUE.onlyIR));
  const sensor = t >= CUE.sensorTV - 0.1 ? 0.5 + 0.5 * bitAt(code, t - 1.1) : 0;
  const volume = ramp(f, at(CUE.reads), at(CUE.reads) + 10);
  const tagO = rings * ramp(f, at(CUE.onlyIR) + 6, at(CUE.onlyIR) + 18);

  return (
    <AbsoluteFill>
      <Backdrop top={P.bgTop} bottom={P.bgBottom} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={cam} target={tgt} fov={42} />
        <StudioEnvironment intensity={0.45} />
        <ambientLight intensity={0.15} />
        <directionalLight position={[-4, 5, 6]} intensity={2.4} />
        <directionalLight position={[5, 1, -4]} intensity={1.6} color="#7a8cff" />
        <TV position={TV_POS} sensor={sensor} volume={volume} />
        <Remote press={press} pressed={isVol ? "volume" : "power"} position={REMOTE_POS} rotation={[TILT, 0, 0]} scale={SCALE} />
        <IRRings from={LED} to={SENSOR} t={t} code={code} start={CUE.onlyIR} end={99} opacity={rings * 0.9} travel={1.1} />
        {ledRing > 0 && (
          <mesh position={LED} rotation={[0, 0, 0]}>
            <ringGeometry args={[0.2, 0.235, 48]} />
            <meshBasicMaterial color={P.text} transparent opacity={ledRing} toneMapped={false} />
          </mesh>
        )}
      </ThreeCanvas>
      <Title opacity={1 - strip}>A tiny light at the front</Title>
      <Title opacity={strip} top={200} size={56}>A code of blinks</Title>
      <CodeStrip t={t} opacity={strip} active={isVol ? 1 : 0} />
      <Tag top={478} opacity={tagO}>Infrared drawn so you can see it</Tag>
    </AbsoluteFill>
  );
};

const CodeStrip: React.FC<{ t: number; opacity: number; active: number }> = ({ t, opacity, active }) => {
  const rows: [string, number[]][] = [["POWER", CODES.power], ["VOLUME +", CODES.volume]];
  const bw = 30, x0 = 330;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", opacity }}>
      {rows.map(([name, bits], r) => {
        const on = r === active;
        const y = 318 + r * 78;
        const head = Math.floor(t * 12) % bits.length;
        return (
          <g key={name} opacity={on ? 1 : 0.35}>
            <text x={x0 - 28} y={y + 40} fill={on ? P.text : P.dim} fontFamily={FONT_TEXT} fontWeight={700} fontSize={32} textAnchor="end">{name}</text>
            {bits.map((b, i) => (
              <rect key={i} x={x0 + i * bw} y={b ? y + 8 : y + 46} width={bw - 6} height={b ? 46 : 8} rx={3}
                fill={b ? (on && i === head ? P.text : P.irGhost) : "#333a4d"} style={on && i === head && b ? { filter: "drop-shadow(0 0 8px #fff)" } : undefined} />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
