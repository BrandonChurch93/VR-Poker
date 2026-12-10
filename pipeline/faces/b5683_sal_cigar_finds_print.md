# B5683 (3) Print: Sal's Two Standing Cigar NOT MET Finds (Reads Alone)

Clock: Dec 9, 2026 MT. Base tree: `768131a5f68886e6427e9ad87a3af66c9ebfec28` (`scratch/faces-b5539-cigar-ease`).
Reads alone (no build, no draw) from `public/assets/men/sal-head.film.glb`, `public/assets/men/sal-head.rough.glb`, `src/faces/names.ts`, `src/faces/head.ts`, `src/faces/CONTRACT.md`, `src/faces/HANDOVER.md`, and blind reader sheets `x1_m486.txt` & `x2_m486.txt` (`sheets/b5539_sal_cigar_sheet.png`). Every claim is labeled `MEASURED`, `STATED`, or `UNKNOWN`.

## Find 1: Near End Loose Outside the Shut Lips at Rest and at the Smile (`m486` rows 3, 5, 8, 10)

### Parts and Triangles (MEASURED)
- **`cigar` (`node[0]`, `mesh[0]`)**:
  - Pivot `T = [21.90, -80.18, 24.27] mm` (head-local, identical film & rough).
  - Film: 4 primitives (body 288 verts / 478 tris, band 192 verts / 320 tris, ember 129 verts / 224 tris, ash 132 verts / 192 tris; total 1,214 tris). Innermost 17 mm near end (`x_local < 5 mm`, prim 0): **58 verts, 148 tris**.
  - Rough: `cigar.001` 506 verts / 520 tris + `cigar_3` 129 verts / 224 tris (total 744 tris). Innermost 17 mm near end (`x_local < 5 mm`): **21 verts, 59 tris**.
- **`head` (`node[3]`, `mesh[3]`, `_PART = 0` skin)**:
  - Total skin verts: 23,855 film / 6,525 rough (head mesh 49,288 tris film / 11,709 tris rough).
  - Morph target `sal_cigarClench`: **986 non-zero verts film / 1,144 rough**; in the cigar seat box (`x in [15,42] mm, y in [-95,-68] mm, z > 25 mm`): **365 verts / 763 tris film** and **228 verts / 491 tris rough**.
  - Displacement of `sal_cigarClench = 1.0` at the seat: `dX = [-0.04, +7.91] mm`, `dY = [+0.12, +5.13] mm`, **`dZ = [-13.96, +0.96] mm`** (film); `dX = [-0.05, +7.99] mm`, `dY = [-0.27, +5.24] mm`, **`dZ = [-14.07, +0.83] mm`** (rough). Across the mouth-corner skin (`x in [20,38] mm, y in [-88,-74] mm`), mean Z shifts **`-1.59 mm` film** and **`-4.98 mm` rough** (peak `-14.0 mm` at the corner crease).
- **Root Cause (MEASURED)**:
  - At rest and smile (`jawOpen = 0`), `sal_cigarClench` is driven at `1.0`, pulling the left mouth corner up to `-14.0 mm` backward (`-Z`) while the lips stay pinched shut beside the cigar.
  - `node[0].extras.rideM` has **no entry for `sal_cigarClench`** (38 keys listed; `sal_cigarClench` omitted). Thus the rigid cigar butt stays forward while the closed mouth corner pulls back behind it. Both readers on `m486` (`x1_m486.txt` rows 3, 5, 8, 10; `x2_m486.txt` rows 3, 5, 8, 10) saw the entire near end standing outside the shut lips and cutting across the lower lip corner (`x 364..400, y 480..545`) with a hard edge on base and trial alike.

### What Was Tried (MEASURED)
- `b0c5eb430` (B5361 (3)): `OWN_POSE.Sal` `+3.0 deg` Z rotation around `p_in = [-12.004, -1.939, 6.899] mm` (`offsetM = [-0.000118, 0.000626, 0]`, `0.00 mm` shift at `p_in`).
- `865287750` (B5520 (2)): restricted `+3.0 deg` lift to mouth hold alone with 2-step hand ease.
- `9d1505de7` -> `768131a5f` (B5539 (4) / B5611 (3) / B5653 (1)): added `+10.5 deg` extra mouth-hold Z lift around `p_in` (`+13.5 deg` at rest, eased to `+3.0 deg` on laugh & before hand take).
- None of these shifted `p_in` inward (`-X, -Z`) into the retracted `sal_cigarClench` corner or altered `sal_cigarClench`, so Find 1 was unchanged on `m486`.

## Find 2: Dark Gap Beside and Under the Cigar on Open-Mouth Rows (`m486` rows 1, 2, 4, 6, 7, 9)

### Parts and Triangles (MEASURED)
- **`head` (`mesh[3]`)**: `_PART = 0` lower/upper lip skin at the seat (**365 verts / 763 tris film**, **228 verts / 491 tris rough**), `_PART = 1` upper teeth (804 verts film), `_PART = 2` lower teeth (804 verts film), `_PART = 3` inner mouth cavity (122 verts film).
- **`cigar` (`mesh[0]` prim 0)**: 478 tris film / 520 tris rough.
- **Root Cause (MEASURED)**:
  - `node[0].extras.rideM.jawOpen = [0.0, -8.5, -4.5] mm` (identical film & rough).
  - At laugh peak (`jawOpen = 0.24`), film lower-lip skin at `x in [22,34] mm` drops mean `dY = -3.83 mm`, while `rideM.jawOpen` drops the cigar only `-2.04 mm` (**`+1.79 mm` differential gap opening**).
  - At spoken peak (`A1.06 f59`, `jawOpen = 0.302`), film lower-lip skin drops mean `dY = -5.14 mm`, while `rideM.jawOpen` drops the cigar only `-2.57 mm` (**`+2.57 mm` differential gap opening**). On rough, lower-lip mean drop is smaller (`-0.82 mm` laugh / `-2.01 mm` spoken), so the gap under the cigar is smaller on rough while the open-mouth cavity beside the butt remains visible on both tiers (`x2_m486.txt` rows 1, 2, 4, 6, 7, 9; `x1_m486.txt` rows 1, 7, 9 dark red strip `x 343..412, y 484..499`).

### What Was Tried (MEASURED)
- `B3163 (3)` (`m125 J24`): lowered Sal laugh peak `jawOpen` `0.45 -> 0.24` (reduced but did not close the under-cigar strip).
- `2114c946f` / `aa7b4c9cc` (B4637 (2) / B4966): added `tests/faces.sal-laugh-cigar-lip-gap.browser.test.ts` guarding the laugh-peak lower-lip gap on film & rough.
- `B4112 / B4172 (1)`: added `sal_laughUpperLip` (moves only 11 seat verts by `<= 0.11 mm`; targets central upper lip, not lower-lip contact under the cigar).

## Roads Cheapest First (with Forecast Each)

1. **Road 1 (CHEAPEST — `src/faces/` code alone, zero GLB rebuild): Mouth-hold inward seating shift (`-X, -Z`) on `OWN_POSE.Sal` + `jawOpen` extra downward ride on mouth hold**
   - Change: translate the cigar inward along `-X` (`~ -2.5 mm`) and `-Z` (`~ -5.0 mm`) on mouth hold alone (eased out with `mouthExtraWeight` before hand take so hand-hold poses and `< 0.01 mm` handoff stay exact), and add a small mouth-hold `jawOpen` downward ride (`~ -5.0 mm * jawOpen`, i.e., `-1.2 mm` at laugh peak / `-1.5 mm` at spoken peak).
   - Forecast (STATED):
     - **Find 1**: Strong partial to full fix on rest/smile — seats the tapered near end `5 mm` deeper into the retracted `sal_cigarClench` corner so the butt no longer stands loose in front of the shut lips. Watch-out: must verify the deeper butt does not increase upper-tooth overlap (`_PART=1`) on open-mouth rows and keeps smoke-thread clearances (`>0.13 m` eye, `>=0.08 m` nose) green.
     - **Find 2**: Partial fix — closes `~1.2–1.5 mm` of the `1.79–2.57 mm` under-cigar strip on film laugh/spoken without over-dropping rough; cannot close the horizontal open-mouth cavity *beside* the cigar (inherent to an open jaw without a lip-wrap sculpt).
2. **Road 2 (`src/faces/` shape weights alone, zero GLB rebuild): Reduce `sal_cigarClench` at rest/smile (`1.0 -> 0.5`)**
   - Forecast (STATED): Halves the `-14 mm` corner retraction so the lips sit further forward around the butt, but alters Sal's approved rest expression/silhouette (`faces.config.test.ts` + rest corner crease) and does not address Find 2.
3. **Road 3 (Head GLB rebuild — Sal's head builder): Sculpt lip-wrap pocket into `sal_cigarClench`, add `sal_cigarClench` to `node[0].extras.rideM`, recalibrate `rideM.jawOpen` per tier, and smooth the cigar butt's upper step**
   - Forecast (STATED): Full fix for both Find 1 (true lip wrap over the butt, no ragged step, no tooth clipping) and Find 2 (per-tier lower-lip contact); highest cost (GLB rebuild, pin updates, full head gate).
