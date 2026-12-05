# Vince's and Donnie's built heads on their bodies: the proofs (B480, B497 (2), B513)

Derived pictures and numbers. None of them is approved. No score is given here.

- Code commit: `83cba7ffcb85b1767ee060641041278f44e65aaa` on `agent/rough-bodies`. Every record beside a file
  names it under `commit` and again under `commitWhenWritten`; the two are the same in every record (MEASURED),
  so the tree had no change between the start and the end of each run.
- Head files: Donnie's from `b60e7983`, Vince's from `233d9335`, taken file by file.
- The records' field `agent` says "lead": that is the tool's default word, not who ran it (the men's builder ran it).

## Rebuild

    node pipeline/look/bench/men_heads/capture.mjs --tier rough            # then --lamp 0, then --tier film, then --tier film --lamp 0
    PYTHONDONTWRITEBYTECODE=1 python3 pipeline/look/bench/men_heads/gaps.py out/work/men_heads/rough
    node pipeline/look/bench/men_heads/eyes.mjs --tier rough
    node pipeline/look/bench/men_heads/neck.mjs --tier rough               # and --tier film
    node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough

## What is here

| folder | what |
|---|---|
| `rough/`, `film/` | the seat frame, each man from the front, his left and his right at 3x, lamp on; `_man` is the man alone in white for the outline; `gaps.json` reads the `_man` pictures |
| `rough_lamp0/`, `film_lamp0/` | the seat frame and each man from the front at 3x, lamp off |
| `eyes_rough.json` | each eyeball's angle off the line to the seat's eyes, frames 2520 to 2686 of `hand.whole` |
| `neck_rough.json`, `neck_film.json` | the neck against the collar in mm, four sides, frame 2638 |
| `drawlines_rough.json` | draws and triangles of each group in both passes, frame 33 of `hand.before-draw` |

## Numbers (all MEASURED, at the code commit above)

Draws and triangles, rough tier, against the share of 12 draws and 25,000 triangles a man:

| man | head group | whole man | against the share |
|---|---|---|---|
| Vince | 4 draws, 13,864 triangles | 10 draws, 24,064 | inside by 2 draws and 936 triangles |
| Donnie | 11 draws, 14,883 triangles | 17 draws, 25,104 | over by 5 draws and 104 triangles (the head alone is over its 4 and 14,000 by 7 draws and 883 triangles) |

The whole frame: 170 draws, 403,780 triangles. No mesh of either head was drawn in the shadow pass on that frame (cause UNKNOWN).
Not thinned here: the head's builder says one more commit brings Donnie's rough head to 14,000 triangles and 4 draws or fewer (STATED by him).

Eyes at rest (frame 2638, both men idle, the look on the player), worse numbers first:

| tier | Donnie L | Donnie R | Vince L | Vince R |
|---|---|---|---|---|
| rough | 0.3 deg | 0.4 deg | 0.2 deg | 0.3 deg |
| film | 0.24 deg | 0.34 deg | 0.23 deg | 0.22 deg |

Rough sweep, 144 frames: Vince's worse eye on the frames his look is held: least 0.18, middle 0.36, greatest 12.08 deg
(frame 2604, a glance away); 53 of 109 held frames are over 1 deg, in steps of about 1.6, 3.1 and 4.0 deg: the
reader's small darts of the eye (`src/faces`, not this builder's). Donnie: least 0.15, middle 0.19, greatest 3.02 deg;
2 frames over 1 deg. The film sweep was stopped after 12 minutes (about 2 minutes a frame on this machine): UNKNOWN.

Cause of the rest being off before: the head files' eye pose was not it (0.00 deg). Vince's mount stood 2.08 deg off
the bone `head`; mended in the loader (the mount's own frame; the shoulders' turn; a second reading of the face
from where the eyes stand after the turn).

Neck against collar, frame 2638. Gap: 0 mm on every side, both men, both tiers. In mm: how far the body stands
outside the head's lower edge / how far up from that edge the body covers / where the head first stands outside, and by how much.

| | front | back | his left | his right |
|---|---|---|---|---|
| Vince rough | 30.8 / 50 / +45 by 45.7 | 58 / 65 / +55 by 20 | 62.9 / 75 / +65 by 10.1 | 70.5 / 70 / +60 by 12.2 |
| Vince film | 31.8 / 50 / +45 by 45.2 | 58 / 65 / +55 by 19.9 | 63.9 / 75 / +65 by 10.1 | 71.6 / 70 / +60 by 12.1 |
| Donnie rough | 98.3 / 25 / +20 by 3.2 | 45.9 / 40 / +35 by 0 | 76.1 / 70 / +60 by 11.2 | 156.4 / 75 / +65 by 14.2 |
| Donnie film | 98.3 / 25 / +20 by 3.7 | 45.7 / 50 / +45 by 1.2 | 77.5 / 70 / +60 by 10.4 | 156.2 / 75 / +65 by 12.9 |

Outline (`gaps.json`, 16 `_man` pictures): holes 0 in 15; 1 pixel (0.7 mm2) in rough, lamp on, `donnie_right`.
Head and neck are one outline in all 16. Both men's left views have 2 white pieces; the second piece is not at
the neck and was not identified. 0.81 to 0.83 mm a pixel at the neck.

## What differs most, worst first (seen in the pictures)

1. Donnie from his left at 3x: a black band between hair or jaw and the collar's rim, 17 to 35 mm tall in film,
   21 to 41 mm in rough. It is the collar's inner face; no room shows through it. A white sliver and a pink edge at its right end.
2. Donnie from the front at 3x: a grey-white patch and a dark band under the right side of his chin.
3. Seat frame: Donnie's own fan is in his left hand AND the table's fan floats by his shoulder (two fans; B505's work).
4. Vince: his head sits on the knitted collar; no room shows between them from the seat or either side.
5. Donnie's rough head over its share (above).

## B527 (3): no head in the lamp's shadow pass (MEASURED, `shadowbox_rough.json`, made at `fbd24c8d`, 0 changes)

    node pipeline/look/bench/men_heads/shadowbox.mjs --tier rough

Frame 33 of `hand.before-draw` from the seat, rough tier. The lamp stands at (0, 1.61, 0) and looks down; its live
cone is 38 deg, its shadow camera's half angle 36.1 deg (45.9 deg at the corners), far 7 m.

| man | head shapes | cast shadow set | inside the shadow camera's box | handed to the shadow pass | body shapes handed to it |
|---|---|---|---|---|---|
| Sal | 9 | 9 | 1 | 1 (`head`; its `frustumCulled` is false) | 10 of 10 |
| Vince | 4 | 1 (`head`; eyeballs and toothpick are not set to cast, by his file) | 0 | 0 | 2 of 4 |
| Donnie | 11 | 11 | 0 | 0 | 2 of 4 |

Every head shape stands 57.6 to 69.8 deg off the lamp's axis (the middle of its bounding ball; Sal's `head` 64.7,
Vince's 69.4, Donnie's 65.6), outside the 36.1 deg half angle. So it is the light's box, not the mount: the mount
sets `castShadow` on the head meshes and three leaves them out because they are outside the shadow camera.
Sal's `head` alone is handed to the pass in the same frame, because that mesh is never culled; it stands as far
outside the box (64.7 deg) and whether any of it lands in the shadow map is UNKNOWN (not measured).
Nothing is changed.

## B527 (2): the band between Donnie's jaw and his collar's rim, both tiers

`band_donnie_rough/`, `band_donnie_film/`: for each of three cameras (front, left, right; frame 2638, seed and
take in `band.json`) the game's picture at 3x (`*_x3.png`), three masks (`*_head.png`, `*_inner.png`,
`*_outside.png`) and `band_numbers.json`. Each folder's `band.json.record.json` names commit `653e02ef` at its
start and when written. The head file is not changed.

    node pipeline/look/bench/men_heads/band.mjs --man donnie --tier rough   # then --tier film
    python3 pipeline/look/bench/men_heads/band.py out/work/men_heads/band_donnie_rough out/work/men_heads/band_donnie_film

The bar reads "from each side at 3x on both tiers: between jaw and collar rim no band darker than the collar's
outside and wider than 5 mm". What is counted against it: the body's faces that look toward the neck's axis and
are seen (the collar's inner faces), where they are darker in the game's picture than the middle of the collar's
outside; their greatest run down one column (MEASURED, mm; about 0.82 mm a pixel):

| camera | rough: inner px, darker px, darker run | film: inner px, darker px, darker run |
|---|---|---|
| left | 52, 3, 1.6 mm | 153, 2, 1.6 mm |
| right | 54, 0, 0.0 mm | 144, 7, 4.9 mm |
| front | 225, 137, 11.5 mm | 279, 174, 12.3 mm |

- From each side the darker run is 0.0 to 4.9 mm on both tiers; the film's right is 0.1 mm under the 5.
- From the front it is 11.5 mm (rough) and 12.3 mm (film). The bar names the sides; the front is given because it was measured.
- The dark band that is seen under the jaw from the left and the right is the collar's OUTSIDE, not its inner
  faces: outside as seen from the left 11,208 px (rough) and 13,933 px (film), greatest run 61.0 and 76.7 mm, its
  darkest tenth at light 2.4 and 2.1 of 255, mean sRGB (69, 50, 46) and (88, 68, 60); from the right mean
  (135, 91, 91) and (128, 85, 82).
- Between the head and the collar's outside, pixels of neither (`underTheJaw`): left 273 px rough (run 31.3 mm,
  middle light 0.0) and 59 px film (20.6 mm, 92.4); right 2,300 px rough (33.0 mm, 54 of them inner faces) and
  2,898 px film (33.0 mm, 108 inner). What those pixels are of is UNKNOWN beyond "not the head and not the collar's outside".
- Nothing here says how it looks.
