# B7408: the read of (1) and the paper of (2)

Clock 9:37 PM MT, Dec 12 (read by the command that wrote this line). Root free 1956 MB. Zero starts. One read, run once
(exit 0, 0.5 s, bound 12 s). Words, forecast, what follows and the reader pushed first at 4fe8f8851; the print
`out/read13_1.txt` pushed as it came at 33c5ab60b (`.err` 0 B).

## Fallen first

- (N3) FELL: roughness at the three rough rows is 0.3725, under my low of 0.5. Film's is 0.7804 (inside).
- (N1), (N2), (N4) HELD. Seconds 0.5, inside 0.2 to 10.
- Where the ruling differs from my paper: nothing found.
- No fault of mine found in this read.

## (1)(a) The metal and roughness picture at the six part 4 rows, MEASURED

| Tier | Rows | TEXCOORD | Place (u, v) | Picture's px (3 numbers) | Roughness (2nd / 255 x factor 1.0) | Metal (3rd / 255 x factor) |
|---|---|---|---|---|---|---|
| rough cf2fda54 | 3969, 3964, 3990 | TEXCOORD_1 | 0.5, 0.5 (4 by 4 picture) | 0, 95, 0 | 0.3725 | 0 (factor 0.0) |
| film 29570caa | 16132, 16054, 16061 | TEXCOORD_0 | 0.99414, 0.99414 (512 by 512) | 255, 199, 0 | 0.7804 | 0 (factor 1.0, number 0) |

- The three rows of each tier share one place, and the nearest px and the mean about it are the same.
- Metal is 0 on both at these rows: the metal factor's 0 against 1.0 changes nothing here.
- Roughness, rough over film: 0.477.
- What follows, as set down before the read: (N2) held, so the material's metal is not the difference. (N3) fell:
  the number is said as measured and no more. What a roughness of 0.37 against 0.78 does at these px: NOT READ.

## (1)(b) The six paths and their blobs on the pair 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, MEASURED

| Path | Blob |
|---|---|
| src/scenes/vince/built/headdrawn.ts | e148617d961767f547cc0d6a1818c227c1963a78 |
| src/scenes/vince/built/index.ts | e35413a8cb982e7be7dc74b2bbe08dd6f3aa78cc |
| src/faces/head.ts | 9988414b864f376d78dd75d822e1be9451526186 |
| src/faces/headcast.ts | 06c575cbb707bc47e2d31380ca10d4db5db5f60c |
| src/faces/glb.ts | 58d9cabab50216ab3f9828ff64c04953789a0745 |
| src/world/lights.ts | 100e9233f64047534d45888269ca2980d3b27735 |

(3) for 07307998 stays NOT READ in this paper.

## (2) The five lines, by hand, no script. None is a cause until seen at work

Opened for it, after the read, all on the pair: `src/faces/headcast.ts` lines 55 to 77 (23 lines, by `git show`);
`src/world/lights.ts` lines 1364 to 1365, 1463 to 1478, 1485 to 1492, 1504 to 1506 (29 lines, from my scratch copy
`/dev/shm/mi/lights_pair.ts.txt`, whose `git hash-object` I took by hand: 100e9233…, the pair's blob above); and
the 12 single lines a search of that copy gave for vinceRoughLidCreaseOn, headFeltStrength, castShadow (908, 918,
934, 1009, 1052, 1074, 1355, 1357, 1364, 1466, 1491, 1492). Used again from B7403's reads: 145, 146, 155, 1068,
1388, 1457, 1494.

| Line | What it does by its own words | Could it, by file alone, change the light at the opening on one tier only? | Mark |
|---|---|---|---|
| headcast.ts 67 | `if (tier !== "rough" \|\| cast) return marked;` then (68 to 74) the meshes named head or eyeball_L, eyeball_R get `castShadow = false`. So on rough the head and eyeballs cast no shadow; on any other tier nothing is changed. `cast` is true only where "headsCast" is asked (56). | YES in kind: a head that casts on film and not on rough can shade its own inside on film alone. With it: lights.ts 1068 and 1074 give each man's top light its shadow on film alone. Whether a shadow falls at these px: NOT READ. | line READ; effect at the px NOT READ |
| lights.ts 1355 | `vinceRoughLidCreaseOn = vinceMouthOn && frame.tier === "rough"`. Used at 1466 to 1477: in a box of the head's rest place (x 8 to 62 mm either side, y -26 to +34 mm, z over 10 mm), on dark red, it holds red down to 1.05 of green; times `(1.0 - sgMouthKeep)`. | NO by file: line 1457 sets `sgMouthKeep` to 1 on parts 1 to 5, so the mask is 0 on the opening's parts. Vince's mouth box (155) is centred at y -102 mm, outside the clamp's y. | READ |
| lights.ts 1358, 1359 | The head's felt strength: film takes `feltStrengthFilm` where a man has one (Vince 0.533, line 146), else `feltStrength` (Vince 0.419, line 145). Used at 1491: for Vince `mix(0.806, strength, smoothstep(-0.045, -0.005, rest y))`; added at 1504 times `hfMouthOut`, which is 0 inside the mouth box. | NO by file inside the mouth box: there the term is times 0 on both tiers; and under rest y -45 mm the strength is 0.806 on both. Then 1494 scales all light on parts 3, 4, 5 by 0.11 on both. Whether every px of the opening lies inside the box at rest: NOT READ. The lamp's own number in that term (`uHeadFeltLamp`): NOT READ. | READ; two things NOT READ |
| lights.ts 1364 | The name under which the head's program is kept: it adds the tier where a man has a film felt strength, "\|vm3" where the mouth switch is on, "\|vlc1" where the lid clamp is on. | NO by itself: it names a program, it changes no light. It tells that the two tiers run two programs. | READ |

- Seen in passing, STATED, not asked: line 1486, `roughnessFactor = max(roughnessFactor, skinSpec.roughMin)`. The page
  may lift a material's roughness to a floor. Its condition and Vince's `roughMin`: NOT READ. So the 0.3725 above
  is the file's number, not shown to be the page's.
- No cause is named. No mend is proposed. The limit of 32 is not changed and no change is proposed.

## What stands told and what is left, at part 4's px (rough over film 1.54, 1.95, 2.08)

- Told, the same on both tiers: point colour (115, 29, 29), colour factor (1), base picture (white), metal (0).
- Told, differing: the mesh under the 34 px (rough mixes parts 3 and 4); roughness (0.37 and 0.78); which head
  file loads; on rough the head casts no shadow.
- Not read: what the roughness and the shadows do at these px; the page's roughness floor; the grade.

## Standing

(D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. The lining's colour trial on film CLOSED, NOT MET. Part
4's colour closed by paper as not borne out; not MET. FOUND, NOT MENDED: faces 8765, 8772, 11358, 9457; part 5's
point colour on Vince at C6.21 (LEAVE); the test's 2 red rows of 7; the sheet tool's lot. N2, N3, C6 CLOSED unread,
not met. Lower set parked; proposals 2, 3, 4 not taken. Sheet 20 to no reader; key unopened. The limit of 32 not
changed, none proposed. Nothing called MET on scratch. Nothing named, placed, offered or laid. No file of Vince's
head changed. I sent his head's builder nothing.
