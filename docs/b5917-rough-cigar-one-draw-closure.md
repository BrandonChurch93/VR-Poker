# B5917 — One-Draw Rough Cigar Scratch Build Closure (`d7c222d14` NOT MET)

Date: Dec 10, 2026 (ruling B5917, 9:27 AM MT)
Branch: `scratch/head_try2_depth_six-b5917-rough-cigar-one-draw`
Bars commit: `2276ed359` (`docs/b5917-rough-cigar-one-draw-bars.md`, pushed before build)
Build commit: `d7c222d14` (`scripts/mend-sal-b5917-rough-cigar-one-draw.py` + `public/assets/men/sal-head.rough.glb` blob `4ea9b7fe2d9822e70aad03c46a20372dc6fff2b8`, sha256 `c00618ba25bf0b06371baac9a3dd796adbd768440e3da08c94d5ef65f4798498`)

## Disposition

- **CLOSED NOT MET BY NAME** on bar (c) (pixel diff `> 8/255` against `ae31794f1` in the 4 views). No third cigar build made. Standing on `ae31794f1`.

## Bar Readout (`d7c222d14` vs `ae31794f1`)

- **(a) Rough head draws**: **`4` against `4`** (`head`, `eyeball_L`, `eyeball_R`, `cigar_3`; `0` extra draws) — MET.
- **(b) Counts**: `cigar_3` = **`635` pts / `744` tris** (`506 + 129` pts, `520 + 224` tris); rough head total triangles = **`13,309` <= `14,000`** (`head` `6,525` pts / `11,709` tris, `eyeball_L` `302/428`, `eyeball_R` `302/428`, `cigar_3` `635/744`); `head` mesh untouched — MET.
- **(c) Pixel diff against `ae31794f1` (`480x360`, `night.first`, `F1.03`, `seed=1988`)** — **NOT MET**:
  - `rest_seat` (`fov=38°`, f0): **`31`** px `> 8/255` (`31` darker, `0` brighter), `83` px `> 0`, max channel diff **`46`**.
  - `rest_close` (`fov=14°`, f0): **`105`** px `> 8/255` (`104` darker, `1` brighter), `398` px `> 0`, max channel diff **`50`**.
  - `laugh_seat` (`fov=38°`, f124): **`14`** px `> 8/255` (`11` darker, `3` brighter), `67` px `> 0`, max channel diff **`34`**.
  - `laugh_close` (`fov=14°`, f124): **`55`** px `> 8/255` (`54` darker, `1` brighter), `219` px `> 0`, max channel diff **`33`**.
- **(d) File sizes**: `sal-head.rough.glb` = **`3,394,212` B** (`<= 3,397,200` B, `-2,988` B vs `ae31794f1`); `sal-head.film.glb` = **`5,451,236` B** (blob `eacc94c4bab062a1da954899cd19a18cf9c9ef3b`, sha256 `0fff1d0757301a95ab6312ed6379b15ff8f1b9106c0b32350551a9545dc88e0b`, unchanged) — MET.
- **(e) Own 17 `tests/head.sal-*.test.ts` files run alone**: **`16` pass, `1` fail** (`tests/head.sal-b4038-laugh-lower-row.test.ts`, exact same `4/7` fails as `ae31794f1`; `0` new red) — MET.

## Exact Cause of Bar (c) Miss

1. **Emissive mipmap bleed eliminated**: the `1024x512` atlas with its `128`-texel `#000000` moat reduced ember interior diff to **`0, 0, 0`** across the glowing tip (`x=384..392` at `y=324` all `d=[0,0,0]`).
2. **Remaining diff cause (`cigar_atlas_base` `wrapT = REPEAT` at `v = 0.9960`)**:
   - On `ae31794f1`, `cigar.001` and `cigar_3` have `0` coplanar/overlapping triangles (`cigar_3` tri centroids are `>= 0.8125 mm` from all `cigar.001` tri centroids), so index order was not the cause of the dark collar ring or triangle `519` (`[504, 474, 505]`, `(382, 324)`).
   - Instead, `cigar.001`'s collar-ring vertices (including triangle `519`: `v=504` `uv=(0.4652, 0.9960)`, `v=474` `uv=(0.0040, 0.9960)`, `v=505` `uv=(0.4806, 0.9960)`) sit at **`v = 0.9960`** (`y = 254.98`, `0.02` texels from the bottom edge of `cigar_atlas_base`).
   - On `ae31794f1`, glTF's default sampler **`wrapT = REPEAT (10497)`** wrapped bilinear/mipmap taps at `v = 0.9960` from dark row `255` (`[19, 12, 6]`) into bright row `0` (`mean [173, 171, 171]`).
   - In `d7c222d14`, `y = 256..511` of the left half replicated dark row `255` (`CLAMP_TO_EDGE`), removing that `REPEAT` wrap and darkening triangle `519` (`[53, 38, 27]` -> `[4, 2, 1]`) and the 1-pixel collar ring (`31/31` darker in `rest_seat`, `104/105` darker in `rest_close`).
   - Tiling `cigar_atlas_base` vertically in `y = 256..511` (so row `256` is row `0` of `cigar_atlas_base`) would reproduce `wrapT = REPEAT` across `y = 255|256`; no third build is made without the lead's word.
