import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import { continueRender, delayRender } from "remotion";

// Block the first frame until the fonts are usable, so canvas-drawn labels
// and DOM text never render with a fallback face.
const handle = delayRender("fonts");
Promise.all([
  document.fonts.load("500 64px Inter"),
  document.fonts.load("700 64px Inter"),
  document.fonts.load("500 64px 'Space Grotesk'"),
  document.fonts.load("700 64px 'Space Grotesk'"),
]).then(() => continueRender(handle));
