# B5799 — Four Reader-Caught Rows & Bars (Pushed Before Read)

Clock read: Thu Dec 10, 2026 (MT). Written and pushed before reading `428e15ea` against `ae31794f1`.

## Rows and Bars

1. **Row A — Cigar band breadth at the lips (film `clay_band.001` `n=192`, rough band `n=230`)**
   - Measure: transverse breadth (`maxY - minY` and `maxZ - minZ` in head/cigar space) of the band vertices at rest and at `F1.03 f124` laugh peak on `428e15ea` vs base `ae31794f1`.
   - Bar: **`0.000 mm` change** (`0.0%` loss vs base at both rest and laugh peak on both tiers; first kind `9e1936a9c` lost ~50% breadth).

2. **Row B — Cigar slope at rest and at `F1.03 f124` laugh peak**
   - Measure: pitch angle in degrees from horizontal (in the head `XY` viewing plane, `atan2(dy, dx)`):
     - (i) **Main roll (band center -> ember center, `s >= 27.5 mm`)** at rest and laugh peak;
     - (ii) **Full cigar (near-end center -> ember center)** at rest and laugh peak.
   - Bar: main roll slope delta vs base **`<= 0.05°`** (exact `0.00°` expected because all `s >= 27.5 mm` vertices are untouched); full-cigar effective slope delta vs base **`<= 2.0°`** (first kind `9e1936a9c` bent `+3.5°..+4.9°`).

3. **Row C — Dark pocket / vertical gap between upper lip skin (`_PART == 0`) and cigar stem at the right mouth corner**
   - Measure: in the right-corner contact zone (`x = +22..+45 mm`, `z` overlapping the cigar stem), minimum vertical separation `upperLipBottomY - cigarTopY` in mm at rest and at `F1.03 f124` laugh peak (positive = open gap; negative = overlap/contact).
   - Bar: at rest, lip-to-stem vertical gap **`<= 2.5 mm`** (lips wrap the tapered stem without a wide open chasm); at `F1.03 f124` laugh peak, reported in mm beside base `ae31794f1` (no upper-lip clipping through the stem; gap open only where jaw opens).

4. **Row D — Background smoke streak shift (scene-owned, left to Sal's scene builder)**
   - One-line cause in our head file: tapering the bite end shifts the full-cigar AABB box-middle `(minY+maxY)/2, (minZ+maxZ)/2` read by `src/scenes/sal/built/measure.ts` (`cigarEndsOf`) by **`2.47 mm`** (`-2.4 mm Y, -0.4 mm Z` in room space) on `428e15ea` while the glowing ember `cigar_3` moves `0.000000 mm`; left to Sal's scene builder.
