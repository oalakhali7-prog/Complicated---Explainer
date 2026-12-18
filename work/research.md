# Research: why you can't fold paper more than about 7 times

**Central question:** If 42 folds would reach the Moon, why does a normal sheet stop at about 7?

**Viewer takeaway:** Every fold doubles the thickness and halves the size, and each extra fold needs about four times as much paper, so the paper runs out long before the Moon does.

## Claims

| # | Claim (plain language) | Source | What the source supports | Confidence / caveat |
|---|---|---|---|---|
| 1 | Paper about 0.1 mm thick, folded 42 times, would be about 440,000 km thick, past the Moon. | Scientific American, "How many paper folds would get you to the Moon?" https://www.scientificamerican.com/article/how-many-paper-folds-would-get-you-to-the-moon/ ; Big Think, https://bigthink.com/starts-with-a-bang/paper-folding-to-the-moon/ | 0.1 mm × 2^42 ≈ 439,805 km. | Checked by hand. Thought experiment: no real sheet can be folded 42 times. |
| 2 | The Moon is on average about 384,400 km away. | NASA Space Place, https://spaceplace.nasa.gov/moon-distance/en/ | Average distance 384,400 km. | Distance varies (≈363,000–406,000 km); 42 folds clears even the far point. 41 folds (≈220,000 km) does not. |
| 3 | Everyday printer paper is about 0.1 mm thick, about as thin as a human hair. | Standard 80 g/m² office paper ≈ 0.1 mm; human hair is roughly 0.02–0.18 mm. | Order of magnitude. | "About as thin as a hair" is a rough comparison, said as such. |
| 4 | Each fold doubles the layers: 1, 2, 4, 8, 16, 32… | Arithmetic. | — | Exact. |
| 5 | After 27 folds the stack (≈13.4 km) would be taller than Mount Everest (≈8.85 km). | Arithmetic: 0.1 mm × 2^27 = 13,422 m. Everest 8,849 m (2020 survey). | — | 26 folds = 6.7 km, so 27 is the first fold that passes Everest. |
| 6 | Most people get stuck at about 7 folds with an ordinary sheet. | Mental Floss https://www.mentalfloss.com/article/62865/how-many-times-can-you-fold-piece-paper ; Ripley's https://www.ripleys.com/stories/fold-paper-seven-times ; ScienceABC https://www.scienceabc.com/eyeopeners/can-you-really-fold-a-piece-of-paper-only-7-times.html | The "7 or 8 folds" limit is the popular claim for normal-size paper. | Said as "about seven", not as a law. Bigger or thinner sheets go further. |
| 7 | After 7 alternating folds an A4 sheet is ~128 layers ≈ 13 mm thick and only ≈ 19 × 26 mm across: almost as thick as it is wide. | Arithmetic: 0.1 mm × 128 = 12.8 mm; 297/16 × 210/8 mm. | — | "Almost as thick as it is wide" is accurate; not "thicker". |
| 8 | When a thick stack is folded, the outer layers must wrap around the inner ones, and that curve uses up length. In one-direction folding the paper needed grows about 4× per extra fold. | Gallivan's formula L = (πt/6)(2ⁿ + 4)(2ⁿ − 1): Science News, https://www.sciencenews.org/article/folding-paper-half-twelve-times ; Mental Floss (above). | Ratio L(n+1)/L(n) → 4 for large n. | "About four times as much paper" is correct for one-direction folding with many folds. |
| 9 | In 2002 high school student Britney Gallivan worked out the limit and folded one piece of paper in half 12 times, using a strip about 1.2 km long. | Guinness World Records, https://guinnessworldrecords.com/world-records/494571-most-times-to-fold-a-piece-of-paper ; GWR news 2025, https://www.guinnessworldrecords.com/news/2025/10/how-many-times-can-you-actually-fold-a-piece-of-paper-student-busts-myth | 27 Jan 2002, 12 folds, tissue paper ≈ 1,219 m long; she derived the equations. | Some reports call it toilet paper; script says "a roll of thin paper". A later 13-fold claim (St. Mark's School) is not confirmed by Guinness, so the video does not say "world record holder today". |

## Do not accidentally imply
- That 7 is a hard law of nature. It's a practical limit for a normal sheet.
- That the stack would really reach the Moon. It's a thought experiment.
- That the 4× rule is the same as the 2× thickness rule. Thickness doubles; paper *needed* roughly quadruples.
- That Gallivan still holds an unchallenged record today (unverified 13-fold claim exists). Say only what she did in 2002.
- On-screen growth bars should show Everest and the Moon on a log-style "jump" scale, labelled as not to scale.
