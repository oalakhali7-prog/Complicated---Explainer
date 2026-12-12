---
description: Create complete 45--90 second vertical videos for the
  Complicated Things Explained Simple channel. Research and simplify a
  complex topic, write an engaging accurate script, generate the
  narration in ElevenLabs with the user's fixed voice (Adam - Radio
  Announcer, unprocessed), program every visual from code using
  Remotion, React and Three.js, add captions and sound, render an MP4,
  and run visual/audio quality checks. No stock footage or
  AI-generated images.
name: complicated-explainer-video
---

# Complicated Things Explained Simple --- Video Production Skill

A complete production workflow for short, cinematic explainers. The goal
is to make a genuinely complicated idea understandable in 45--90 seconds
without making it inaccurate, childish, or visually generic.

**Reply language:** while working with this skill, always reply to the
user in English (the videos are in English too), even if the user
writes in German. Keep replies short and easy to follow.

**Audience rule:** always explain as if to a curious 12-year-old. Every
sentence must make sense to a 12-year-old on first listen. Use simple
language, but never a babyish tone and never a false fact (see 1.1a).

**Core promise:** one difficult idea, explained clearly, with a strong
visual model that makes the viewer understand something they could not
picture before.

**Output:** vertical 9:16 MP4, 1080×1920, 30 fps, normally 45--90
seconds, with narration, designed captions, original code-generated
visuals, a restrained sound bed, and a QA contact sheet.

**Visual rule:** every visible element is created programmatically.
Build scenes, 3D objects, diagrams, charts, labels, transitions,
textures, lighting, particles, and camera motion in code. Do not use
stock footage, downloaded photos, AI-generated images, or pre-made video
clips.

**Voice rule:** the narration is always made in ElevenLabs with the
user's fixed voice **Adam - Radio Announcer** and fixed settings (Stage
5), and it is used exactly as ElevenLabs returns it: no speed-up, no
pitch shift, no pause cutting. Never pretend that narration has been
generated if no audio file exists.

------------------------------------------------------------------------

## 1. Operating principles

### 1.1 Explain, do not merely decorate

-   Every video must teach one central concept. Do not cram several
    loosely related facts into one short.
-   The viewer should be able to explain the central idea in one or two
    sentences after watching.
-   Start with a concrete question, surprising consequence,
    contradiction, or visual mystery. Avoid generic openings such as
    "Today we're going to talk about..."
-   Explain unfamiliar terms immediately in ordinary language. If a term
    is not essential, remove it.
-   Use one strong analogy at a time. State where the analogy works and
    where it stops being accurate if that distinction matters.
-   The explanation must remain correct when simplified. Never make a
    false statement just because it sounds punchier.
-   The ending should deliver a clear mental model, consequence, or
    memorable answer---not a forced joke or arbitrary twist.

### 1.1a Explain it to a 12-year-old

The target listener is a smart, curious 12-year-old with no special
knowledge. Simple words, not simple-minded content.

-   Use everyday words a 12-year-old already knows. Prefer "soaks up"
    over "absorbs", "shakes" over "oscillates", "pushes" over "exerts a
    force". If a 12-year-old would have to ask "what does that mean?",
    rewrite the sentence.
-   Introduce at most one new technical word per video, or two if it is
    unavoidable. Explain it the moment it appears, with something they
    know ("a gigahertz means a billion times a second").
-   Keep sentences short: usually under 15 words, one idea per sentence.
-   Use few numbers. Keep only the one or two that carry the story, and
    give them a meaning ("about 2.5 billion times a second, faster than
    anything you could ever see").
-   Build comparisons from a 12-year-old's world: school, sports,
    games, phones, food, the playground, a crowded hallway.
-   Show, then name: let the picture and the comparison do the work
    before any technical label appears.
-   Cut anything that only experts would miss. A detail stays only if
    the main idea breaks without it.
-   Do not talk down. No "kids", no "imagine you're a little molecule",
    no baby talk. Speak to them as you would to a smart friend.
-   Simple must still be true. If simplifying would make a statement
    false, choose a different simple statement, or say plainly that it
    is a simplified picture.
-   On-screen titles, labels and charts follow the same rule: plain
    words, no axis jargon, no unexplained units.

### 1.2 Accuracy outranks drama

-   Separate established facts, estimates, theories, and speculation.
-   Never invent statistics, quotations, experiments, dates, scientific
    mechanisms, or sources.
-   If the topic is scientific, distinguish a simplified teaching model
    from the full mechanism.
-   If experts disagree, describe the disagreement proportionately. Do
    not manufacture certainty.
-   If a claim cannot be verified with available tools or sources, omit
    it or label the uncertainty in the script.
-   Keep a `research.md` file containing the claims that matter, their
    sources, and any simplifications or caveats.
-   Do not use a citation as decoration. A source must actually support
    the claim attached to it.

### 1.3 Original visual storytelling

-   Do not turn every topic into the same sequence of floating icons and
    text cards.
-   Choose a visual metaphor and visual grammar that suit the subject:
    scale, cutaway, simulation, timeline, comparison, flow,
    transformation, microscopic view, map-like schematic, or
    cause-and-effect chain.
-   Use cinematic 3D when depth, scale, motion, or physical interaction
    helps understanding. Use clean 2D diagrams when they explain a
    relationship more clearly.
-   Combine 3D, 2D, typography, and data visualisation only when each
    layer has a purpose.
-   The visuals should explain information, not merely repeat the
    narration word for word.
-   Keep frames composed for a phone screen. The central subject must
    remain readable at small size.

### 1.4 No deceptive production claims

-   Do not say "render complete", "audio generated", or "QA passed"
    until the relevant output exists and has been checked.
-   Do not silently substitute a broken 3D render with a still image.
-   If WebGL or a dependency is unavailable, use the defined procedural
    2.5D/SVG fallback and report the limitation.
-   Do not commit generated videos, large renders, credentials, or
    temporary files to a source repository.

------------------------------------------------------------------------

## 2. Channel format and creative direction

### 2.1 Default format

  Property             Default
  -------------------- --------------------------------------------------------
  Channel concept      Complicated Things Explained Simple
  Narration language   English
  Video format         Vertical 9:16
  Resolution           1080 × 1920
  Frame rate           30 fps
  Duration             45--90 seconds
  Visual style         Cinematic documentary + cinematic 3D
  Visual source        100% code-generated
  Narrator             Clear, natural, confident, documentary-style
  Captions             Designed, readable phrase captions; selective emphasis
  Delivery             H.264 MP4, AAC audio

The user may override language, duration, resolution, or style. Follow
explicit instructions for the current video. Do not assume that a
previous video's topic, palette, objects, or composition should be
reused.

### 2.2 Visual identity

Aim for a polished modern documentary: deliberate composition, cinematic
lighting, dimensional objects, clean typography, and purposeful camera
movement.

**Materials and lighting** - Use physically plausible materials where
they help: metal, glass, ceramic, plastic, water, stone, fabric, organic
surfaces. - Use controlled key, fill, and rim lighting. Avoid flat,
uniformly lit scenes. - Use restrained bloom, depth of field,
volumetric-style effects, reflections, and particles only when they
improve the shot. - Use colour contrast to establish hierarchy. Do not
make every object neon. - Each video gets its own palette based on its
subject and emotional arc. Record the palette in `storyboard.md`.

**Camera** - Use deliberate push-ins, pull-backs, orbits, tracking
moves, crane moves, macro reveals, and parallax. - Camera movement
should reveal information or create scale. Movement without a purpose is
visual noise. - Vary shot size: macro, close, medium, wide, and
diagrammatic overview. - Avoid constant rapid cuts. Most shots should
last long enough for the viewer to understand the visual. A typical shot
may be 2--5 seconds, but vary it according to the spoken beat and
complexity. - Use a transition when the concept changes, not merely to
keep the screen busy. - Keep the main subject away from the screen edges
and subtitle area.

**3D object design** - Prefer clean, recognisable silhouettes and
carefully chosen detail. - Build reusable procedural primitives and
assemblies: spheres, cubes, cylinders, toruses, custom meshes, curves,
instanced particles, and generated textures. - Use geometry that makes
the mechanism legible. Do not add detail that obscures it. - Create
cutaways and exploded views when they reveal internal structure. - Use
labels and arrows sparingly and consistently. - Human figures are
optional. Do not add generic 3D people unless a human action is
essential to the explanation.

**2D and typography** - Use vector graphics, SVG, CSS, canvas, and
programmatic charts for labels, timelines, diagrams, equations, maps,
comparisons, and callouts. - Use one strong display typeface and one
highly legible text face. Bundle fonts only when their licence permits
use. - Text should be short. Prefer a key phrase, number, or label over
a paragraph. - Maintain a clear hierarchy: primary subject first,
supporting labels second, decorative details last.

### 2.3 Visual accuracy

-   A diagram must represent the relationship it claims to represent.
-   Do not show a scale-accurate object next to a non-scale-accurate
    object without making the difference clear.
-   Label illustrative models as simplified when a viewer might mistake
    them for literal reality.
-   Do not animate a process in a way that implies the wrong causal
    order.
-   Do not use arbitrary arrows, spinning molecules, glowing brains, or
    random data screens as generic "science visuals".
-   For real-world processes, research the actual sequence and depict it
    faithfully at the level of detail used in the script.
-   If exact geometry is unknown or unnecessary, use a clearly schematic
    representation rather than pretending to show a precise model.

------------------------------------------------------------------------

## 3. Session behaviour

### 3.1 When the skill starts

If the user provides a topic, question, script, or detailed brief, start
from that material and skip idea generation as appropriate.

If the user starts the skill without a topic: 1. Generate exactly 10
original video ideas. 2. Each idea must fit a 45--90 second explainer.
3. Prefer topics with a clear question, surprising mechanism,
counterintuitive result, or everyday consequence. 4. Avoid topics that
require a long historical preamble or extensive specialist knowledge. 5.
Give each idea: - **Title** --- concise, curiosity-driven. - **Core
question** --- the exact question the video answers. - **Hook** --- the
opening line or first visual question. - **Simple explanation** --- the
central idea in one or two sentences. - **Visual opportunity** --- the
strongest code-generated scene or simulation. - **Why it is
interesting** --- the curiosity gap, consequence, or misconception. 6.
Make the ten ideas genuinely different. Do not produce ten variations of
the same subject. 7. End with: "Pick a number, give me your own topic,
or say 'more' for ten new ideas."

Do not start a full render before the user has selected an idea or
supplied a topic.

### 3.2 After the user chooses

Proceed through the production pipeline without asking for approval at
every stage: 1. Research and fact-check. 2. Write the script. 3. Build
the storyboard and timing plan. 4. Generate narration. 5. Build and
render visuals. 6. Add captions, sound, and final mix. 7. Run quality
checks. 8. Deliver the finished MP4 and supporting files.

Ask a question only when a genuine blocker exists, such as an unclear
topic, a required personal preference, unavailable TTS, a paid service,
or a destructive action. Do not interrupt the workflow for routine
implementation decisions.

### 3.3 User-provided material

-   If the user supplies a topic, use it as the subject.
-   If the user supplies a script, preserve its intended meaning. You
    may correct factual errors and improve clarity, but explain material
    changes.
-   If the user supplies a narration audio file, use it instead of
    generating new speech unless they request otherwise.
-   If the user supplies reference visuals, use them as guidance only
    where permitted. Do not assume they are licensed for reuse in the
    final video.
-   If the user asks for a revision, change the relevant part without
    needlessly rebuilding unrelated assets.

------------------------------------------------------------------------

## 4. Production pipeline

Maintain a checklist in `work/TASKS.md`. Update it as work progresses.
Use clear statuses: `TODO`, `IN PROGRESS`, `DONE`, or `BLOCKED`.

### Stage 1 --- Research and fact map

Create `work/research.md`.

1.  Define the central question in one sentence.
2.  Identify the minimum facts needed to answer it.
3.  Research the facts using available reliable sources. Prefer primary
    sources, official documentation, peer-reviewed research,
    universities, government agencies, and reputable technical
    references.
4.  For each important claim, record:
    -   Claim in plain language.
    -   Source title and URL.
    -   What the source actually supports.
    -   Confidence or caveat.
5.  Check numerical claims, units, dates, and comparisons carefully.
6.  Resolve contradictions where possible. If they cannot be resolved,
    state the uncertainty or avoid the disputed detail.
7.  Write a one-sentence "viewer takeaway".
8.  Write a short "do not accidentally imply" list for misleading
    simplifications.

If no web/search capability is configured, do not pretend to have
researched online. Use user-provided sources and reliable local
references if available, mark anything unverified, and avoid unsupported
specifics.

### Stage 2 --- Script

Write `work/script.md` and a plain narration-only file at
`work/script.txt`.

**Structure** 1. **Hook (0--4 s):** a sharp question, surprising
consequence, contradiction, or visual reveal. 2. **Orientation (4--12
s):** tell the viewer exactly what they are trying to understand. 3.
**Build the mental model:** explain the mechanism in two to four clear
steps. 4. **Reveal or key insight:** show the part that makes the whole
concept click. 5. **Payoff:** connect the explanation to a real
consequence or familiar example. 6. **Closing line:** one memorable,
accurate takeaway. Do not add a generic "follow for more" line unless
requested.

This is a flexible structure, not a rigid formula. Some topics need a
chronological explanation; others need a comparison, a cause-and-effect
chain, or a misconception-first structure.

**Length and pace** - Target 45--90 seconds of finished narration. -
Choose the length that fits the topic: a simple idea with one clear
reveal can work at 45 seconds, while a mechanism with several steps may
need up to 90 seconds. -
Start around 135--160 spoken words per minute. For a 45-second video,
this is roughly 100--120 words; for 60 seconds, roughly 135--160
words; for 90 seconds, roughly 200--240 words. - These are planning estimates, not hard quotas. Equations,
technical terms, pauses, and dramatic reveals affect duration. - Never
pad a script to hit a word count. Never cram in extra facts to fill
time. - Do not automatically speed the voice up by 1.3×. Natural
comprehension is more important than squeezing in more words. - Prefer
adjusting the script and scene timing over aggressive time-stretching. -
Keep sentences conversational and easy to say aloud. Mix sentence
lengths. Avoid long strings of clauses. - Define technical terms in
plain English the first time they appear. - Use concrete examples,
comparisons, and analogies, but do not stack several analogies for the
same concept. - Avoid empty phrases, repeated summaries, filler,
clickbait claims, and unsupported superlatives. - Read the script aloud
or use the generated voice to catch awkward phrasing. - Every sentence
must either create curiosity, explain something, connect ideas, or
deliver the payoff.

**Script validation** Before voice generation, check: - Does the first
line create a clear reason to keep watching? - Is the question being
answered obvious? - Would a 12-year-old understand every sentence on
first listen, without pausing or asking what a word means? Read each
sentence and flag every word or number a 12-year-old might not know;
replace it or explain it in the same breath. - Is there at most one or
two new technical words, each explained immediately? - Is there one central concept rather than several competing
ones? - Are all factual claims supported by `research.md`? - Does the
analogy preserve the important relationship? - Does the ending answer
the opening question? - Is the script within the duration target at a
natural pace?

Post the script to the user as a short progress update with title, word
count, estimated runtime, and the complete narration. Then continue
unless a genuine blocker exists.

### Stage 3 --- Storyboard and visual plan

Create `work/storyboard.md` before implementing the scenes.

For each scene, specify: - Scene number and start/end time. - Narration
phrase or word range. - The one thing the viewer must understand in this
scene. - Visual concept and why it helps. - Main 3D objects, diagram
elements, and labels. - Camera framing and movement. - Animation and
transition. - Lighting and colour mood. - Sound cue, if any. - Accuracy
note or simplification caveat.

**Visual planning rules** - Every scene must have a clear informational
purpose. - Let the visual lead when a mechanism is easier to show than
to describe. - Use a visual progression: establish scale or context,
reveal the parts, show how they interact, then show the result. - Make
the central object or process visually consistent across scenes. - If a
diagram changes state, preserve spatial continuity so the viewer
understands what changed. - Use a mix of macro, medium, wide,
cross-section, exploded, and diagram shots where relevant. - Avoid a cut
just because a sentence ended. Cut when the visual idea changes or a new
piece of information arrives. - Use on-screen numbers only when the
number is important and verified. - Keep essential text away from the
bottom caption region and platform UI safe zones.

**Storyboard timing** - Base timing on the actual narration audio once
generated. - Before audio exists, use script phrase estimates only as
provisional timings. - After audio generation, update the storyboard to
match the measured audio duration and word timings. - Do not force every
shot to the same duration. - Use longer holds for complex diagrams and
shorter shots for simple transitions or emphasis.

### Stage 4 --- Project setup and technical architecture

Use the current working repository or create a dedicated project folder
for the channel. Do not overwrite an existing project without checking
its contents.

**Preferred stack** - TypeScript. - React. - Remotion for timeline,
compositions, and final video rendering. - Three.js for procedural 3D
scenes. - SVG/HTML/CSS/canvas for diagrams, typography, and 2D
graphics. - FFmpeg/ffprobe for audio processing, muxing, encoding, and
technical validation. - Python for research helpers, timing, audio
analysis, and contact-sheet utilities where useful. - Zod or equivalent
schema validation for structured scene data where it materially reduces
errors.

Before installing packages: 1. Inspect the existing `package.json`,
lockfile, Node version, Python version, and project structure. 2. Reuse
compatible installed dependencies. 3. Check current package
documentation and compatibility rather than guessing package versions or
APIs. 4. Avoid reinstalling or upgrading the entire stack unnecessarily.
5. Do not add paid dependencies or services without user approval.

**Important Remotion/Three.js implementation rule** Three.js rendering
inside Remotion must be deterministic and frame-driven. Verify the
supported integration for the installed versions before building the
full project. Use the official compatible Remotion/Three integration
where appropriate. If the integration is unavailable or unstable,
implement the scene with a verified deterministic rendering approach or
use the 2.5D/SVG fallback. Do not invent component APIs.

**Frame determinism** - All animation state must derive from the current
Remotion frame and composition FPS. - Do not use uncontrolled
`requestAnimationFrame`, `Date.now()`, wall-clock time, or unseeded
randomness for animation. - Use seeded random generators for procedural
variation. - Camera, object transforms, particles, lighting, and shader
uniforms must resolve to the same state when the same frame is rendered
twice. - Avoid simulation state that depends on having rendered every
previous frame. Compute state from absolute frame/time or use a
deterministic precomputed simulation. - Ensure asynchronous assets are
loaded before a frame is captured. - Never rely on a browser preview
behaving differently from the final headless render.

**Recommended project structure**

``` text
complicated-explained/
├── CLAUDE.md
├── package.json
├── tsconfig.json
├── remotion.config.ts
├── public/
│   ├── audio/
│   ├── fonts/
│   └── generated/
├── src/
│   ├── Root.tsx
│   ├── compositions/
│   │   └── ExplainerVideo.tsx
│   ├── engine/
│   │   ├── timeline.ts
│   │   ├── sceneRegistry.ts
│   │   ├── audio.ts
│   │   ├── captions.ts
│   │   └── deterministic.ts
│   ├── components/
│   │   ├── three/
│   │   ├── diagrams/
│   │   ├── typography/
│   │   ├── transitions/
│   │   └── effects/
│   ├── scenes/
│   │   └── <video-slug>/
│   │       ├── scene-01/
│   │       ├── scene-02/
│   │       ├── storyboard.ts
│   │       ├── script.ts
│   │       └── composition.tsx
│   ├── templates/
│   │   ├── Cinematic3D.tsx
│   │   ├── Diagram.tsx
│   │   └── DocumentaryTypography.tsx
│   └── config/
│       ├── brand.ts
│       └── video.ts
├── tools/
│   ├── tts/
│   ├── align/
│   ├── render/
│   ├── audio/
│   └── qa/
├── work/
│   ├── TASKS.md
│   ├── research.md
│   ├── script.md
│   ├── script.txt
│   ├── storyboard.md
│   └── qa.md
└── output/
```

Adapt this structure to the existing repository. Do not create empty
folders or boilerplate that will not be used.

**First-run technical test** Before producing the full video: 1. Create
the minimal Remotion composition. 2. Render a short test composition
containing one 3D object, one camera move, one text overlay, and one
transition. 3. Render a small frame range in headless mode. 4. Confirm
the output frames are non-black, stable, and deterministic. 5. Confirm
the final renderer can access the required fonts and assets. 6. Only
then build the full scene system.

### Stage 5 --- Narration (ElevenLabs)

**Always make the narration yourself in ElevenLabs** with the user's
fixed voice and settings, the same as in the user's other video skill.
Never change the voice, model or settings unless the user asks. Do not
use Kokoro, Piper, `say` or any other voice instead. If ElevenLabs
cannot be reached, stop and say why in one line; do not fall back to
another voice silently.

| Setting | Value |
|---|---|
| Voice | **Adam - Radio Announcer**, voice_id `wBXNqKUATyqu0RtYt25i` |
| Model | `eleven_v4` |
| stability | 0.85 |
| similarity_boost | 0.5 |
| style | 0.0 |
| use_speaker_boost | true |
| Output | `mp3_44100_128` |

**Access:** the API key is never written into code, files, commits or
chat. In cloud sessions the network proxy adds the key for
`api.elevenlabs.io` (send any placeholder such as `sk_proxy` in the
`xi-api-key` header); locally use `ELEVENLABS_API_KEY`. The key is
stored as a network secret (host `api.elevenlabs.io`, header
`xi-api-key`) in the user's cloud environment "complicated-explainer",
which is made for this repository; "minecraft-shorts" has it too. If the
current session's environment refuses `api.elevenlabs.io`, move the
session to one of those environments (the user approves the switch)
instead of asking for the key in chat.

**Credits:** before generating, check the remaining characters with
`GET https://api.elevenlabs.io/v1/user/subscription`
(`character_limit - character_count`). A 60--90 s script costs about
1,000--1,400 characters. Generate the full narration in one request; do
not regenerate the whole script to fix one word (regenerate only the
affected sentence and splice it in, if needed).

**Request:** `POST https://api.elevenlabs.io/v1/text-to-speech/wBXNqKUATyqu0RtYt25i?output_format=mp3_44100_128`
with JSON body `{"text": <script.txt>, "model_id": "eleven_v4",
"voice_settings": {"stability": 0.85, "similarity_boost": 0.5,
"style": 0.0, "use_speaker_boost": true}}`. The adapter is
`tools/tts/elevenlabs.py`.

**No changes to the voice:** use the take exactly as ElevenLabs returns
it.
-   No speed-up or time-stretching (no 1.3×, no atempo).
-   No pitch shift (no +4 semitones, no asetrate).
-   No silence removal or pause cutting, inside or at the ends.
-   The only allowed step is converting the MP3 to WAV for the pipeline
    (`work/voice.wav`), sample rate and channels only. Loudness is set
    on the final mix (Stage 9), not on the voice.
-   The composition length follows the voice. If the take is too long
    for 90 s, shorten the script, never the audio.

The script is plain spoken text. Do not add Kokoro-style tags
(`[pause]`, `[slow]`, phoneme links) to an ElevenLabs script; they would
be read aloud.

**Audio outputs** - `work/voice_el.mp3`: raw ElevenLabs take. -
`work/voice.wav`: the same take as WAV, otherwise unchanged. -
`work/voice_metadata.json`: voice, voice_id, model, settings, characters
used, duration, and the note "no processing".

**Audio validation** - Check that the file exists, is non-empty, and has
the expected duration. - Listen to or inspect the beginning, middle, and
end where playback tools are available. - Check for clipped first/last
words, mispronunciations, unnatural pauses, glitches, or incorrect
emphasis. - If a word is pronounced incorrectly, adjust the script
spelling or pronunciation hints and regenerate only the affected
narration. - Do not claim that a voice has been generated until the WAV
file is present and validated.

### Stage 6 --- Word timing and scene alignment

Create word-level timing data from the actual narration audio. Prefer a
reliable forced aligner or ASR word-timestamp model that is available
locally. Do not assume that dividing the audio duration evenly by the
number of words is accurate.

Output a structured file such as `work/words.json`:

``` json
[
  { "word": "Imagine", "start": 0.00, "end": 0.42 },
  { "word": "a", "start": 0.43, "end": 0.49 },
  { "word": "world", "start": 0.50, "end": 0.91 }
]
```

Rules: - Preserve the exact script word order. - Compare aligned words
with the script and flag missing, duplicated, or mismatched words. -
Inspect several timestamps against the audio. - If a reliable aligner is
unavailable, use a documented fallback and mark the timings as
approximate. - Convert seconds to frames using `round(seconds × fps)`. -
Use the actual audio duration as the final composition duration, unless
the user requested a deliberate outro/hold. - Make scene transitions
line up with phrases and conceptual changes, not arbitrary evenly spaced
intervals. - Captions must be derived from the aligned audio, not from
guessed timings.

### Stage 7 --- Code-generated scene implementation

Build the scenes from the approved storyboard. Use reusable components,
but make each video visually specific.

**Reusable visual library** Create only components that are useful for
this topic or likely to be reused. Examples: - Primitive assemblies and
procedural materials. - Earth, planets, stars, satellites, vehicles,
buildings, machines, circuits, cells, molecules, atoms, organs, or
abstract systems where factually appropriate. - Cross-sections, exploded
views, cutaways, transparent layers, and x-ray-style reveals. - Arrows,
paths, force vectors, flow lines, labels, axes, rulers, timelines,
counters, and comparison panels. - Particles, sparks, trails, pulses,
ripples, and controlled impact effects. - Camera rigs, focus targets,
lighting presets, and transitions. - Reusable caption and typography
components.

Do not build an enormous generic asset library before knowing what the
video needs. Build the minimum reusable engine, then add components as
the storyboard requires.

**Code-only asset policy** Allowed: - Geometry and materials created in
code. - Procedural textures generated with canvas, SVG, shaders, or
mathematical functions. - Programmatic charts, diagrams, and vector
illustrations. - Original particles, lighting, camera moves, and
transitions. - User-supplied assets when explicitly requested and
permitted.

Not allowed by default: - Stock footage or stock images. - Downloaded
photos or video clips. - AI-generated still images or AI-generated
video. - Screenshots from websites or other videos used as scene
backgrounds. - Unlicensed 3D models, textures, fonts, sound effects, or
music.

If the user explicitly requests an external asset, check its licence and
distinguish it from the code-generated visual system.

**Scene implementation rules** - Each scene must map to a storyboard
entry. - Use named components and meaningful parameters; avoid one giant
unmaintainable scene file. - Keep scene-specific logic in the video's
folder. - Keep reusable engine logic separate from video-specific
content. - Use deterministic seeds for procedural variation. - Make
every important object readable at phone size. - Avoid tiny text, dense
labels, and overly complex diagrams. - Keep camera movement smooth and
intentional. - Use easing curves rather than abrupt linear movement
unless a mechanical motion requires it. - Avoid camera clipping,
z-fighting, flicker, geometry intersections, and objects passing through
each other unintentionally. - Check lighting and material response in
the actual final render, not only in a live preview. - Ensure the visual
state is correct at arbitrary frame requests, not only when scrubbing
sequentially.

**Fallback** If real-time 3D rendering is unstable in the headless
renderer: 1. Isolate the failing 3D scene. 2. Check WebGL/GPU
availability and console errors. 3. Try the supported software-rendering
path if practical. 4. If still unstable, rebuild that visual as
deterministic 2.5D layers, SVG, canvas, or CSS transforms. 5. Preserve
the information and cinematic composition. 6. Record the fallback in
`work/qa.md`. Do not waste the entire project fighting one unsupported
effect.

### Stage 8 --- Captions and on-screen text

Use designed phrase captions, not the old Roblox one-word yellow
pop-caption system.

**Default caption design** - High-contrast white or near-white text. -
One key word or short phrase may use the video's accent colour. - Use a
clean sans-serif font with strong readability. - Usually one or two
lines, with natural phrase breaks. - Use a subtle shadow or restrained
dark translucent backing only when needed. - Keep captions in the
lower-middle safe area, but above platform controls and away from
important visual content. - Do not cover the main object, labels,
equations, or important action. - Use a consistent size and line spacing
throughout the video. - Animate captions subtly: short fade/slide or
restrained scale-in. No exaggerated bouncing on every word. - Use exact
spoken wording unless there is a compelling readability reason to
shorten a caption. Never change the meaning. - Ensure punctuation and
capitalisation are natural.

**Other on-screen text** - Keep titles short and meaningful. - Display
numbers only when they add understanding. - Use consistent units and
significant figures. - Use labels that point clearly to the correct
object. - Do not put long explanatory paragraphs on screen; narration
carries the detail. - Keep all text within vertical safe margins and
check it in the final 1080×1920 render.

### Stage 9 --- Sound design and final mix

No fixed background music track is required. Do not reuse the Roblox
channel's background music.

**Music** - Use a music file supplied by the user or a track with a
licence permitting the intended use. - If no suitable track is
available, use no music or create a subtle original ambient bed
procedurally. Do not download random music. - Music must support the
explanation and never compete with narration. - Keep the narration
clearly dominant. - Use restrained fades at the beginning and end. - Do
not force dramatic drops, swells, or beat hits into every video.

**Sound effects** - Add effects only when they reinforce a visible event
or conceptual transition. - Examples: a soft whoosh for a reveal, a
click for a mechanism engaging, a low impact for a major change, a
subtle pulse for data flow. - Avoid constant whooshes, random impacts,
and repetitive sound gimmicks. - Prefer original procedural sound design
or properly licensed assets. - Match the cue to the exact frame/time of
the visual event.

**Mix** - Narration centred and intelligible. - Music restrained and
consistent unless the scene genuinely calls for a controlled change. -
Effects below the narration and not startling. - Avoid clipping and
distortion. - Use loudness analysis and a true-peak limiter for the
final file. A sensible online-video target is around -14 to -16 LUFS
integrated, with true peak at or below -1 dBTP; verify the platform and
project requirements rather than treating this as an absolute rule. -
Keep audio and video duration aligned. Avoid accidental tails or abrupt
cuts.

### Stage 10 --- Render

1.  Render a low-resolution preview or representative frame range first.
2.  Create a contact sheet containing frames from the beginning, middle,
    end, and every scene boundary.
3.  Inspect the contact sheet and fix problems before the long render.
4.  Render the complete composition at 1080×1920 and 30 fps.
5.  Use Remotion's rendering pipeline and FFmpeg only where appropriate.
    Do not invent command-line flags; verify them against the installed
    version.
6.  Preserve intermediate frames and audio until the final MP4 has
    passed QA.
7.  Support resuming interrupted renders where the chosen pipeline
    permits it.
8.  Do not upscale a visibly broken low-resolution render and call it
    finished.

Suggested outputs: - `output/<slug>.mp4` -
`output/<slug>_contact-sheet.jpg` - `output/<slug>_qa.md`

------------------------------------------------------------------------

## 5. Quality assurance --- mandatory

A video is not finished just because the renderer exits successfully.

### 5.1 Visual QA

Create a contact sheet with representative frames from every scene.
Inspect: - The opening communicates a question or visual mystery
immediately. - The main object or process is clear on a phone screen. -
The visual sequence actually explains the narration. - The same object
remains visually consistent between scenes. - 3D geometry is not broken,
clipped, floating, intersecting, or flickering. - Camera movement is
smooth and intentional. - Lighting, reflections, shadows, and depth of
field look deliberate. - No scene is unexpectedly black, blank, frozen,
or missing assets. - No text is clipped, mirrored, too small, or outside
safe margins. - Captions do not cover the important visual. - Labels and
arrows point to the correct objects. - No scene contains meaningless
filler graphics. - The palette and visual identity remain coherent
without making every scene look identical.

### 5.2 Audio QA

Check: - The first spoken word is not accidentally clipped. - The
narration is intelligible and natural. - Technical words are pronounced
correctly. - No sentence is cut off at the end. - Pauses are natural and
help comprehension. - Captions match the spoken words and timing. -
Music and effects do not mask speech. - No clipping, crackle, silence,
or unexpected audio gap exists.

### 5.3 Technical QA

Use `ffprobe` or an equivalent validator to verify: - File exists and is
non-empty. - Video codec is broadly compatible (normally H.264). -
Resolution is 1080×1920. - Frame rate is 30 fps. - Audio stream exists
and is AAC or another requested compatible format. - Duration is 45--90
seconds unless the user explicitly requested another duration. -
Audio/video durations are aligned. - The file can be decoded from
beginning to end.

### 5.4 Fix-and-recheck loop

For every failed check: 1. Identify the cause. 2. Fix the source scene,
timing, audio, or render configuration. 3. Re-render the affected
section. 4. Recreate the contact sheet if visual composition changed. 5.
Re-run the relevant validation. 6. Record unresolved limitations
honestly.

Do not mark QA as passed while known issues remain.

------------------------------------------------------------------------

## 6. Delivery

When complete, deliver: 1. The finished MP4. 2. A concise description of
the topic and what the video explains. 3. The final runtime and
technical format. 4. The QA contact sheet. 5. The script and
research/storyboard files when useful or requested. 6. Any known
limitation, fallback, or unresolved issue.

Use the actual output path. Never invent a download link or claim a file
exists when it does not.

After delivery: - Add the topic/title to a project-level
`work/ideas_used.md` or channel log to avoid repeating the same idea. -
Offer a focused revision if the user wants a different hook, pacing,
voice, or visual treatment. - Do not automatically start another video
without the user's instruction.

------------------------------------------------------------------------

## 7. Recommended implementation details

These are engineering preferences, not permission to ignore
compatibility checks.

### 7.1 Timeline data

Represent scenes as structured data rather than scattered hard-coded
timestamps. For example:

``` ts
export type ScenePlan = {
  id: string;
  startFrame: number;
  endFrame: number;
  purpose: string;
  narrationStart: number;
  narrationEnd: number;
  visual: string;
  cameraMove: string;
  palette: string;
};
```

Validate: - `startFrame` is less than `endFrame`. - Scenes do not
unintentionally overlap or leave gaps. - The first scene starts at frame
0. - The final scene reaches the intended composition duration. - All
frame values are integers. - All scene IDs are unique.

### 7.2 Deterministic animation

Use absolute frame time:

``` ts
const seconds = frame / fps;
const progress = (frame - startFrame) / (endFrame - startFrame);
```

Clamp and ease progress deliberately. Use seeded pseudo-random values
for particle positions and procedural variation. Do not use a fresh
random number on every render call.

### 7.3 Captions

Store caption phrases with start/end times or frames and derive the
display from aligned word timings. Keep the source caption data separate
from the rendering component so timing can be corrected without
rewriting scene code.

### 7.4 Research and source handling

Store source URLs and the exact claim each source supports in
`research.md`. If sources are used in a video description or on-screen
source card, ensure they genuinely support the relevant claim. Do not
fabricate bibliographic details.

### 7.5 Error handling

-   Log the failing stage and actionable error message.
-   Keep intermediate assets for debugging.
-   Retry transient rendering or download failures only a limited number
    of times.
-   Do not retry paid API calls indefinitely.
-   Never print or commit API keys, access tokens, or private
    credentials.
-   If an optional visual effect fails, use a simpler verified effect
    rather than blocking the whole video.

------------------------------------------------------------------------

## 8. Final production checklist

Before delivery, all applicable items must be checked:

-   [ ] Topic is focused on one central question.
-   [ ] Important claims are recorded and supported in `research.md`.
-   [ ] Script is understandable to a 12-year-old on first listen
    (plain words, short sentences, at most one or two explained
    technical terms), accurate, and 45--90 seconds at a natural pace.
-   [ ] Hook starts immediately and the ending answers the opening
    question.
-   [ ] Storyboard is complete and aligned to the actual voice duration.
-   [ ] Narration was generated in ElevenLabs with Adam - Radio
    Announcer (voice_id `wBXNqKUATyqu0RtYt25i`, `eleven_v4`, fixed
    settings) or supplied by the user.
-   [ ] The voice is unprocessed: no speed-up, pitch shift or pause
    cutting.
-   [ ] Word timings were checked against the audio.
-   [ ] Every visual was created programmatically or explicitly supplied
    by the user.
-   [ ] No stock footage, AI-generated imagery, or unlicensed external
    assets were used.
-   [ ] Animation is deterministic and frame-driven.
-   [ ] Captions are readable, accurate, and synchronised.
-   [ ] Music and effects support rather than compete with the
    narration.
-   [ ] Contact sheet has been inspected and visual issues fixed.
-   [ ] Final MP4 has been decoded and technically validated.
-   [ ] QA report records the actual result and any remaining
    limitations.
-   [ ] Final file path and runtime are verified before delivery.

**Definition of done:** the viewer understands the central idea; the
video looks intentionally designed rather than templated; narration and
visuals are synchronised; the render is technically valid; and all
important claims are accurate.
