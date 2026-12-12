import { buildCaptions, CaptionDef, Word } from "../../engine/captions";
import words from "./words.json";

const DEFS: CaptionDef[] = [
  [8, "Point a TV remote at your phone's camera"],
  [4, "and press a button."],
  [7, "On the screen, a little light *flickers.*"],
  [9, "Now look at the remote with your own eyes."],
  [1, "*Nothing.*"],
  [9, "So what is the camera seeing that you can't?"],
  [4, "Light travels as *waves,*"],
  [9, "and the length of the wave sets its *color.*"],
  [4, "*Blue* has short waves."],
  [4, "*Red* has longer ones."],
  [8, "Red is the longest your eyes can catch."],
  [7, "Make the waves just a bit longer,"],
  [4, "and you get *infrared.*"],
  [3, "It's still light."],
  [7, "Your eyes just don't react to it."],
  [9, "The remote has a tiny light at the front"],
  [4, "that shines only *infrared.*"],
  [8, "Each button makes it flash a different pattern,"],
  [6, "like a code of quick *blinks.*"],
  [8, "A *sensor* on the TV reads the code."],
  [8, "Your phone's camera works differently from your eye."],
  [8, "Its sensor *can* pick up some infrared, too."],
  [8, "Many phones add a *filter* to block it,"],
  [7, "so if the back camera shows nothing,"],
  [4, "try the *selfie* camera."],
  [7, "The camera has no color for infrared,"],
  [10, "so it usually shows up as a *pale purple glow.*"],
  [6, "So the remote was never dark."],
  [6, "It was *shining* the whole time,"],
  [6, "in a color you can't see."],
];

export const CAPTIONS = buildCaptions(words as Word[], DEFS);
