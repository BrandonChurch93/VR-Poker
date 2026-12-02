# 01 · The brief: what is built and what Brandon receives

Project: <FILL: project name, exactly as Brandon says it>.
Project type: <FILL: film | game | interactive 3D piece | app or site | interactive 3D piece + film | 3D asset pack + film>.

This file states what is built, what Brandon receives at the end, and for any film, how it plays, cuts, and sounds. The subject itself is in `kit/02-SUBJECT.md`.

## What it is

<FILL: plain summary of what is built, what it does or shows, and what makes it worth watching or using.>

<FILL (Brandon's words, with date): Brandon's core direction for the feel, pace, or purpose.>

- Every film frame is computed from the same scene the product draws; nothing is a screen recording or made by a video generation model. (films and interactive 3D)
- Product modes: <FILL: e.g. film only, live interactive app plus showcase film, game, or site>.

## The idea

<FILL: the single hook or proof the project must land.>

## The viewer

- Primary viewer: <FILL: who watches or uses it, e.g. phone scroll with sound off>, hook window <FILL: hook seconds> seconds.
- Secondary viewer (if any): <FILL: who else reviews it and what they look for>.

## Rules for the opening (films only)

- Frame 0 is already a finished picture: <FILL: exact opening composition or camera>. No fade in and no title card.
- Something visibly moves or changes inside the first `<FILL: hook seconds>` seconds.
- Prompt opening (`With Prompt` cut): <FILL: yes or no>. If yes, see `kit/03-METHOD.md`, The prompt opening, and `kit/shared/openers.md`, Showcase film. Exact prompt text: <FILL (Brandon's words, with date): exact prompt text>. It cuts hard to frame 0 of the body without re-timing the body.

## Shot by shot (films only)

| Scene or shot | Span or length | Kind | What happens | Approved key(s) |
| --- | --- | --- | --- | --- |
| `<FILL: id>` | `<FILL: span or bars>` | `<FILL: clean or interface>` | `<FILL: action and camera move>` | `<FILL: key id(s) or None>` |

- Shortest shot: `<FILL: min shot length>`. Maximum shots: `<FILL: max shots>`.
- Continuity rules: <FILL: e.g. side-of-frame lock, cumulative damage, or looping first/last frame>.

## Timing (films only)

- Length: `<FILL: min seconds>` to `<FILL: max seconds>`, target `<FILL: target seconds>` at `<FILL: fps>` fps.
- Before final music is locked, cut to `<FILL: default grid BPM and beats per bar, or supplied track map>`.
- Once the track is locked, `cut/MAP.json` drives every cut and event. Write `cut/CUTLIST.json` (by frame) and `cut/CUES.md` (in words).
- Fixed cuts and events: <FILL: list fixed landmarks and what happens on each, or "None">.
- Cut tolerance: within `<FILL: tolerance>` frames of an accent. Hard cuts only unless listed here: <FILL: exceptions, or "None">.
- Fitting priorities, highest first: <FILL: ordered list of timing priorities>.

## The camera (films and interactive 3D)

- <FILL: movement feel, allowed moves, and locked-camera rules.>
- <FILL: interface vs. clean camera rules, if applicable.>
- The builder writes `cut/SHOTS.md` with lens, move, framing, and focus for every shot. (films only)

## The soundtrack (films and projects with audio)

- See `kit/shared/HOUSE-RULES.md`, Music and sound.
- See `kit/shared/HOUSE-RULES.md`, Voiceover.
- Music source: <FILL (Brandon's words, with date): supplied track path and cut rules, generated candidates, or "None">.
- Sound effects and ambience: <FILL: cue list and loudness targets, or "None">.
- ElevenLabs credit budget: <FILL (Brandon's words, with date): 0 (no calls) or exact credit cap>.
- Mix: deterministic offline mix from `cut/CUTLIST.json` at `<FILL: sample rate>`, `<FILL: loudness LUFS>`, true peak under `<FILL: true peak dB>`. Every frame reads with sound off.

## Deliverables

- See `kit/shared/HOUSE-RULES.md`, File names.
- See `kit/shared/HOUSE-RULES.md`, Resolution and rendering (ask Brandon before final render: 4K only, 1080p only, or both with 1080p for the portfolio; MacBook Pro local render fits in about 150 GB free and deletes render files afterward [HOUSE-RULES.md, 8–9]).
- See `kit/shared/HOUSE-RULES.md`, Portfolio Live link.

Brandon receives at the end:

1. <FILL: primary deliverable, e.g. hosted interactive app/game/site URL, or final film cuts (`With Prompt` and/or `Without Prompt`)>.
2. <FILL: public review page URL (all films and interactive 3D + film), or delete if not a film>.
3. <FILL: portfolio card still and looping video or clip (see The card below)>.
4. <FILL: any extra project-specific deliverable, or delete>.

## The card (portfolio card)

See `kit/shared/HOUSE-RULES.md`, File names (portfolio files).

- Length and format: `<FILL: seconds>` seconds at `<FILL: fps>` fps, no interface, no text, no sound.
- Source: <FILL: cut from film frames starting on the chosen key, or seamless loop where the frame after the last matches frame 0>. Starting key (if cut from film): <FILL: key id or N/A>.
- Framing: subject stays inside `<FILL: required card crop ratios, e.g. centred 4:3 and square>`.
- Web copy: `<FILL: width>` px wide, max `<FILL: size or bitrate>`, plus frame 0 as the card still.

## Not in this project

- <FILL: explicit exclusions, e.g. no text/logos in film body, no voiceover, no people, no vertical cut unless Brandon asks, no real brands, no video-generation frames.>

## What the Builder may tune

- Open to tuning: <FILL: camera numbers, easing, shot holds, non-fixed cuts, music cut ends within limits, item pick order>.
- Not open to tuning: <FILL: scene/shot order, opening rules, fixed landmarks, exact prompt text, and anything Brandon specifies in review>.
- Log every tuning decision in `kit/PROGRESS.md`.
