# VT80 (B4787 (2)): hollowSides.film.cap's red 0.3 to 0.15, film alone, over the carried base (VT78)

Read at 2:12 AM MT, Dec 9. Recipe `pipeline/mouth/trials/vince.VT80.json` (the base's recipe with `hollowSides.film.cap` [0.15, 0.075, 0.065]).
Fit: film sha256 b139b2e451ab, 8,460,216 B; rough 410213fea1b04f6b, 3,143,128 B (`fit.VT80.txt`). Nothing placed, nothing named. One change.
Stills: 1,080 px, film, the laugh and the spoken frame C6.10 f14 at 13.3 and 26.3 degrees upright (`stills.sha256.txt`), drawn by `b4213/vparts.sh` and
`b4482/vbake.sh`; read by `hbars.py` (it gives the base's recorded counts back to the px: 15,196 / 2,378 / 1,885 / 771 / 1,323 / 1,587 / 3,766 / 626 /
14,781 / 187 / 3,628 / 58 and the steps 78 / 66 of `b4775/cornernow.vt78.txt`; `hbars.vt78.txt`).

Bars as written before the fit, none moved. All MEASURED but (h8), which is SEEN.

| bar | written | read | |
|---|---|---|---|
| (h1) | film: only COLOR_0 of the hollow, at most 186 rows, red alone, down alone; rough byte for byte | 142 rows of accessor 14, part 5, red -0.149 to -0.008; rough the same sha256 | MET |
| (h2) | the report's other keys the same; triangles the same | only `hollowSides` differs (pointsBroughtDown 108 to 148); 43,171 / piece 4,234 film, piece 848 rough | MET |
| (h3) | laugh 13.3: each corner box's hollow median red 44 to 62 | left 54, right 54 (from 90, 90) | MET |
| (h3) | red 85 to 95 in the hollow's px from 1,885 to under 100 | 48 | MET |
| (h3) | red over 70 in the two boxes from 1,587 to 60 or fewer | 35 (23 + 12) | MET |
| (h4) | neighbour steps of red over 20 in the boxes: at most 39 and at most 33 (from 78 and 66) | left 41, right 22 | left NOT MET (41 against 39), right MET |
| (h5) | outside the hollow's px and 1 px of rim, 0 px differ by more than 8 at 13.3 and 26.3 | laugh: 0 px differ at all at both | MET in the laugh |
| (h6) | laugh 26.3: red over 70 from 626 to 150 or fewer | 132 | MET |
| (h7) | spoken frame: red over 70 at most 187 / 58; lower gum px as now | 187 / 58; the parts stills differ in 0 px from the base's (so 284 / 63 as counted in `b4703`) | MET |
| (h8) | both corners at 4x | SEEN at 6x: the two flat faces are still there with their straight edge against the dark; their colour went from (90, 17, 13) to (54, 19, 11) | SEEN, not judged |

(h4) left, `steps.vt80.txt`: all 41 steps left (and all 22 right) have one end on a px over red 70 and stand on the hollow's own rim px (a hollow px
touching a px that is not the hollow's): 23 and 12 px, median (116, 32, 22) and (114, 49, 35). None is inside the faces any more (the base: 4 and 13 with
neither). These rim px are the lip loop's copies and the px mixed with the lip, which B4787 (2) keeps out by name. No second number is taken: (h3)'s median
did not miss.

Found beside the bars, `cheekpx.py`, `cheekpx.txt`: in the SPOKEN FRAME on FILM the hollow's paint stands OUTSIDE the opening, through the right cheek's
skin (the still's right): at 13.3 degrees 80 px in two pieces (12 px at x 804..808, y 566..574; 68 px at x 810..821, y 706..749, a line thinner than a px,
share of the hollow's paint 0.34 and 0.44), at 26.3 degrees 17 px (x 677..680, y 625..638). The same px on the base's stills (the parts stills differ in
0 px). Rough 0 px; the laugh 0 px at both distances on film. On the lit still the long line is darker than the skin beside it: base (144, 77, 57) against
skin (153, 91, 69); VT80 (134, 76, 56). VT80's change of the cap's red moved 44 of these px by more than 8 (greatest 17) at 13.3 and 6 at 26.3, the only
px outside the hollow that moved: so the line is the capped part of the hollow's side. NOT MET under bar 4 in this frame, on the base as on VT80.
Older than VT78 by one reading: `b4703/spoken.vt78.txt`'s box of px differing from VT69's by more than 8 (x 454..661) does not reach x 810, so VT69's lit
still held the same there. Whether the placed pair holds it: UNKNOWN (no spoken still of it on this disk).
