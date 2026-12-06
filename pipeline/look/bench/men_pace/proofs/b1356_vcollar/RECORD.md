# Vince's roll-neck against the head's cut edge, and the rough tier's knit (B1356 (4)(i), B1350 (2), B1351 (5))

Made Dec 6, 2026, 2:15 AM MT by the men's builder. Derived pictures; not approved references.

- Code: `agent/rough-bodies` `a3449807ff4757b5e1965e2fd5f86398b2139ef1` (before: `cb95bda2d931c3942a5bdb9504f472c9abc64686`).
- Trees the pictures and counts were made on (local scratch merges, not pushed, not for joining), each clean when
  drawn (the `.record.json` beside each strip names the commit and `commitWhenWritten`):
  - BEFORE `ccb978508dd82fcdb64dffa153a419fc4433cee5` = the heads' merge 16 `27e6db8a` + `cb95bda2`
  - AFTER `adcc9a66a2fd934d65f0f4744f032d7e57df874b` = the heads' merge 16 `27e6db8a` + `a3449807`
  Both wear the same head pair, so the two differ by the body alone.
- Rebuild the body: `bash pipeline/blender/vince/make_body.sh quick` (then copy `out/work/vince/vince-body.{film,rough}.glb`
  to `public/assets/men/`, `npx tsx src/scenes/men/clipsteps.tool.ts`, `npm run men:holds`).
- A still: `node pipeline/look/bench/men_pace/strip.mjs --man Vince --action idle --tier <film|rough> --fov 26.28 --steps 2 --down 0.10 --tag <tag>`
  (the seat's eye, 3x). The sheets here are the first panel of each strip, JPEG q90; no number is read from pixels.

## MEASURED

`counts.txt`: Vince's head's builder's reader on the six poses, both tiers, before and after.

| points of the head outside the collar | rest | left 30 | right 30 | chin up 5 | chin down 28 | chin down 32 |
|---|---|---|---|---|---|---|
| film before | 41 | 37 | 39 | 14 | 592 | 901 |
| film after | 0 | 0 | 0 | 2 (0 under the top at their own angle) | 2 (0) | 1 (0) |
| rough before | 8 | 9 | 7 | 12 | 274 | 345 |
| rough after | 0 | 0 | 0 | 0 | 0 | 0 |

- Film after, the 2, 2 and 1 left: the reader counts them lower than the top edge of their 5-degree sector and none
  lower than the top at their own angle; they stand 59 to 145 mm from the wall. What they are: UNKNOWN.
- Head triangles through the collar's wall: film 2 / 0 / 0 / 20 / 55 / 56 before, 13 / 13 / 13 / 12 / 22 / 50 after
  (at rest up to 2.7 mm under the top, on his left from 28 to 140 degrees); rough 0 / 0 / 0 / 21 / 32 / 37 before,
  0 / 0 / 0 / 0 / 9 / 17 after. Wall triangles through the head, rough, chin down 28 and 32: 18 and 21 before, 33 and
  63 after (the wall has 60 columns where it had 18, so the two are not counts of the same thing).
- "The head's end under the top", chin up 5: -1.5 mm (film) and -1.0 mm (rough) before, -11.5 and -14.0 mm after:
  the collar's top now turns with the head, and at chin up its back edge goes down with it. Not resolved.
- The rough file: 2 draws, 8,464 + 1,500 = 9,964 triangles of 10,000 (9,928 before). No picture, no draw added.
  The film file's sha256 is the same with and without the knit.
- The knit's ribs on the rough tier: one every 10 mm across the strip between the jacket's fronts (by the build);
  50 to the roll-neck's whole ring, which is about 11 mm each at its widest (STATED from the build's radii, not
  measured on the file); 28 of the 50 are built, from 40 degrees to his left round his right side; the paint goes
  from 0.8 to 1.2 of itself. The film tier's ribs are the world's knit picture, about 2 mm (STATED, read off the
  still by eye): the rough ribs are about five times as wide.

## What the eye meets (seen, not measured)

- The roll-neck's front stands further forward and higher than before on both tiers and reaches the jaw's
  underside; from the seat it reads wider at its top than at its base.
- On the rough tier the pale strip of neck between the collar's front and the jaw (before) is not in the after;
  the pale neck behind the jaw, under the ear, is in both.
- The rough ribs are soft light and dark bands; on the roll-neck they lean where its top is brought forward.
