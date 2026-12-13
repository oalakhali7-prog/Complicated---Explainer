import { buildCaptions, CaptionDef, Word } from "../../engine/captions";
import words from "./words.json";

// Each caption consumes as many script words as it shows (digits stand for spoken numbers 1:1).
const LINES: string[] = [
  "Rip a corner off this *QR code.*",
  "Point your phone at it.",
  "It *still works.*",
  "How can a picture with",
  "a *missing piece* still give you the whole message?",
  "Each little square holds a tiny piece",
  "of your message.",
  "Lose some,",
  "and it *should break.*",
  "Here's the trick.",
  "Say I give you three numbers:",
  "*4, 2* and *7.*",
  "I also tell you their total: *13.*",
  "Now cover up the *2.*",
  "13, minus 4, minus 7.",
  "It's still *2.*",
  "That total is a *backup.*",
  "Its only job is to *rebuild* what goes missing.",
  "A QR code does a much stronger version of this.",
  "Along with your message,",
  "it stores extra *backup blocks,* spread across the whole square.",
  "When a *scratch,* a *stain* or a *rip*",
  "wipes some blocks out,",
  "your phone *works them out,* like a puzzle.",
  "At the strongest setting,",
  "about *30 percent* of the code",
  "can be lost, and the message still comes back.",
  "There's one rule.",
  "Leave the *three big squares* in the corners alone.",
  "They tell your phone where the code is,",
  "and which way is *up.*",
  "That's also why companies can put a logo",
  "right in the middle.",
  "The *backup* fills in the hole.",
  "So every QR code carries two things:",
  "your *message,* and a *repair kit* for it.",
];

const DEFS: CaptionDef[] = LINES.map((l) => [l.trim().split(/\s+/).length, l]);
export const CAPTIONS = buildCaptions(words as Word[], DEFS);
