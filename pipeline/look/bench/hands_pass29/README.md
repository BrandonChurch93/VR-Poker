# Hands, pass 29: the band between the left hand and its cuff (B417 2b)

Code of record: `c4219608bd6d9a05723392a2e10c426fdbe9fae9`. Every picture here has a `.record.json` naming that commit.
Numbers are MEASURED (I ran the script and read the number) unless they say STATED or UNKNOWN.

## What the band was

The watch's leather strap, standing forward of the cuff's rim. The red spot in it was the strap's buckle.
A trial frame with the strap hidden (never a proof) showed the band gone and a thin dark line left: the cuff's inside.

Read from `public/models/hands/left-hand.film.glb`, the hand's own frame (wrist 0, fingers forward), in mm:

| Round the forearm | The cuff's rim, before | The strap, before | Strap showing past the rim, before | The cuff's rim, now | The strap, now |
|---|---|---|---|---|---|
| Back of the wrist | -9.9 | -10.8 to +6.8 | 16.7 | -20.3 | -21.2 to -3.8 |
| Thumb side | +1.4 | -10.8 to +6.8 | 5.4 | +1.4 | -21.2 to -3.8 |
| Palm side | -0.5 | -10.8 to +6.8 | 7.3 | -0.5 | -21.2 to -3.8 |
| Little-finger side | 0.0 | -10.8 to +6.8 | 6.8 | 0.0 | -21.2 to -3.8 |

## What changed

- `pipeline/blender/hands/build_hands.py`: the watch sits 10.5 mm further up the arm (`WATCH_CENTER_B` y -0.002 to -0.0125);
  the cuff's lip on the back of the left wrist dips 21.5 mm (`WATCH_LIP_BACK_M`, 11.0 before) so the face still shows there;
  the left cuff's lining is cleared of the strap (`LEFT_LINING_CLEAR_M`); the buckle is no wider than the strap plus 1 mm and 2 mm deep.
- `public/models/hands/left-hand.{film,rough}.glb` and `build.{film,rough}.json` rebuilt. The right hand's files are unchanged.
- `src/hands/skeleton.ts`: the watch's collider follows, `[0, 0.016, 0.0125]`.
- `tests/hands.watch-under-cuff.test.ts`: 10 tests, both tiers' files.

## Checks

| Check | Number |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npx vitest run hands` | 36 of 36 files, 332 of 332 tests, 110 s |
| `tests/hands.watch-under-cuff.test.ts` | 10 of 10; least gap from the rim to the strap 3.00 mm rough, 3.25 mm film |
| The same test on the old files (`broken/`) | 6 of 10 fail, least gap -7.22 mm |
| The whole test, and the three whole-night files, on `c4219608` | UNKNOWN: not run on this commit |

## The strip, by `hands_tools/band_measure.py` (px of the 2720-wide frame; `measures.json`)

Lines drawn from the hand onto the cuff, 12 px apart; the strip is what lies between the last skin and the first cloth.

| Picture | Median px | Most px | Strip's median colour |
|---|---|---|---|
| Approved H5 (a /tmp copy), left wrist | 1 | 2 | 140,128,136 |
| Holding cards, rough, `d1ef1630` | 31 | 40 | 29,5,3 |
| Holding cards, rough, `c4219608` | 2 | 3 | 63,39,53 |
| Holding cards, film, `d1ef1630` | 32 | 41 | 32,7,4 |
| Holding cards, film, `c4219608` | 2 | 4 | 72,43,48 |
| Seat, rough, `d1ef1630` | 25 | 32 | 31,5,3 |
| Seat, rough, `c4219608` | 1 | 2 | 48,32,46 |
| Seat, film, `d1ef1630` | 27 | 34 | 32,7,4 |
| Seat, film, `c4219608` | 2 | 3 | 75,43,47 |

## The pictures

- `pair_2_{rough,film}.png`: H5's box `[0,800,1200,1530]` beside `pack_play`'s box `[0,306,1200,1036]`, a grey gap of 24 px. Camera `room.v1`, 10.1 degrees below level, lens focused on the hand.
- `pair_6_{rough,film}.png`: H5 at half size beside the seat's frame at half size. Camera: the seat's own.
- `wrist_two_commits_{rough,film}.png`: `pack_play`'s box `[150,440,750,840]` at `d1ef1630` beside the same box at `c4219608`.
- `{end_rest,end_rest_wide,end_watch_x3,fan,fan_close}_rough.png`, `{pack_play,seat}_{rough,film}.png`: whole frames.

## What still differs from H5 at the wrist

- The strip is 2 px (most 4) on film where H5's is 1 (most 2), and its colour is 72,43,48 where H5's is 140,128,136: the cuff's inside is darker than H5's shaded rim.
- H5's wrist narrows into the cuff with a soft shaded fold; the build's skin meets a hard rim with no shade cast on the skin beside it.
- On the back of the left wrist the cuff's lip now dips 21.5 mm and the watch shows there with the hand at rest
  (STATED by `kit/02-SUBJECT.md` line 133: "in the poses of H3 to H5 the cuff covers it"). A sleeve that slides back as the wrist is raised would meet that; it needs a second bone for the cuff and button and it crosses into the words unit's watch.
- The sleeve's colour, the left hand's brightness, the hand's share of the frame and the fan's lean are not this pass's (B541 2, 3, 4).
