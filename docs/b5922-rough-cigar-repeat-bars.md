# B5922 — One-Draw Rough Cigar Scratch Build Bars (Third and Last Build)

Date: Dec 10, 2026 (9:44 AM MT ruling B5922)
Base commit: `ae31794f1` (`public/assets/men/sal-head.rough.glb` blob `d2ad543d820bd95df89b38075a42bc788c0f46f8`, `3,397,200` B; `public/assets/men/sal-head.film.glb` blob `eacc94c4bab062a1da954899cd19a18cf9c9ef3b`, `5,451,236` B)

Scope: ONE scratch build (third and last of this form) on `public/assets/men/sal-head.rough.glb` over `ae31794f1`:
- Same one draw (`cigar_3` indices `0..671`, `cigar.001` indices `672..2231`) and same `1024x512` atlas with the `128`-texel `#000000` moat around `cigar_ember_emit`, with `cigar_atlas_base` (`512x256`) laid a second time under itself in rows `256..511` so taps across rows `255` and `256` read as `wrapT = REPEAT` reads them on `ae31794f1`.
- `public/assets/men/sal-head.film.glb` is NOT touched (byte-identical to `ae31794f1`, `5,451,236` B). Named to no one, placed nowhere.

Every bar below must be met on the clean committed scratch build (zero uncommitted changes); if any bar is NOT MET, the one-draw cigar is closed by name with no fourth build:

- **(a) Rough head draws**: `4` against `4` (`head`, `eyeball_L`, `eyeball_R`, `cigar_3`; `0` extra draws added).
- **(b) Merged cigar & head counts**: `635` points and `744` triangles (`506 + 129` points, `520 + 224` triangles), true counts reported beside them; rough head total triangles `<= 14,000`; `head` mesh vertices `<= 8,000` (unchanged at `6,525`); protected rough head vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` untouched; `_PART` `1..5` untouched.
- **(c) Pixel diff against `ae31794f1` in the same four views**: rendered on `sal-head.rough.glb` from the seat (`fov=38°`) and close (`fov=14°`), at rest and at the laugh's peak (`F1.03` curve index `13`), across all `480x360` pixels: count of pixels with `max(|dR|, |dG|, |dB|) > 8` (of `255`) must be **`0`** in all 4 views (`rest_seat`, `rest_close`, `laugh_seat`, `laugh_close`). Report max channel diff and count `> 0`.
- **(d) File sizes**: `public/assets/men/sal-head.rough.glb <= 3,397,200` B; `public/assets/men/sal-head.film.glb` unchanged at `5,451,236` B (SHA-256 identical to `ae31794f1`).
- **(e) Own 17 test files**: each of the 17 `tests/head.sal-*.test.ts` files run alone against the clean committed tree with zero timeouts lengthened and zero scratch paths read, with no row red that is green on `ae31794f1`.
- **(f) Ember interior**: the ember's inside differs by **`0`** (`max(|dR|, |dG|, |dB|) == 0`, e.g. `rest_close` `y=324, x=384..392` and glowing ember interior pixels `d=[0,0,0]`) as on `d7c222d14`.
