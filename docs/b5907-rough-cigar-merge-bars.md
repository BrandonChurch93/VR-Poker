# B5907 — Pitch-Riding Form Closure & Rough Cigar One-Mesh Merge Bars

Date: Dec 10, 2026 (9:00 AM MT ruling B5907)
Base commit: `ae31794f1` (`public/assets/men/sal-head.rough.glb` blob `d2ad543d820bd95df89b38075a42bc788c0f46f8`, `3,397,200` B; `public/assets/men/sal-head.film.glb` blob `eacc94c4bab062a1da954899cd19a18cf9c9ef3b`, `5,451,236` B)

## 1. Closed NOT MET by Name (B5907 (1))

- **Pitch-riding cigar form (`74a6bc72f`, `docs/b5903-cigar-pitch-ride-sums.md`, no build)**: CLOSED **NOT MET** by name.
  - Rest crossings: `48` (film), `21` (rough) against `0`.
  - Laugh peak dark gap (estimated): `12.2 px` close (film), `11.0 px` close (rough) against `4`.
  - Whole upper-tooth box (`UT_AABB`): NOT MET.
  - Upper-lip corner drop needed at laugh peak: `3.98 mm` (film), `3.42 mm` (rough) against `1.94 mm` allowed.

## 2. Rough Cigar Two-Pieces-as-One-Mesh Scratch Build Bars (B5907 (2)–(3))

Scope: ONE scratch build on `public/assets/men/sal-head.rough.glb` over `ae31794f1`, merging `cigar` (`506` pts / `520` tris, `clay_cigar_atlas`) and `cigar_3` (`129` pts / `224` tris, `clay_ember`) into one mesh primitive (`cigar_3` under transform node `cigar`, material `clay_ember`, preserving `extras.ridesOn` and `extras.rideM` on `cigar`, combining `cigar_atlas_base` + `cigar_ember_base` into one `512x512` `baseColorTexture` and masking `cigar_ember_emit` into one lossless `512x512` PNG `emissiveTexture` with `#000000` on the wrapper/band/ash half, plus a `metallicRoughnessTexture` preserving `0.88` roughness on wrapper/band/ash and `0.92` on ember).

`public/assets/men/sal-head.film.glb` is NOT touched (byte-identical to `ae31794f1`). No bar, pin, or limit is moved; no row is reworded; the faces' owner's files are untouched.

Every bar below must be met on the clean committed scratch build (zero uncommitted changes); failure on any bar closes the build NOT MET by name:

- **(a) Rough head draws**: `4` against `4` by the row's own count (`config/showcase.json` rough head group share `4`: 4 drawn primitives in `sal-head.rough.glb` — `head`, `eyeball_L`, `eyeball_R`, `cigar_3` — with `0` extra draws added).
- **(b) Merged cigar mesh counts**: `635` points and `744` triangles (`506 + 129` points, `520 + 224` triangles), with true counts reported beside them; rough head total triangles `<= 14,000`, `head` mesh vertices `<= 8,000` (unchanged at `6,525`), protected rough head vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` untouched, `_PART` `1..5` untouched.
- **(c) Pixel diff before (`ae31794f1`) against after**: rendered on `sal-head.rough.glb` from the seat (`fov=38°`) and close (`fov=14°`), at rest and at the laugh's peak (`F1.03` curve index `13`), across all `480x360` pixels: count of pixels with `max(|dR|, |dG|, |dB|) > 8` (of `255`) must be **`0`** in all 4 views (`rest_seat`, `rest_close`, `laugh_seat`, `laugh_close`). Also report max channel diff and count `> 0`. If `> 8` cannot be `0`, the build closes NOT MET by name with the exact cause.
- **(d) File size**: `public/assets/men/sal-head.rough.glb` bytes `<= 3,397,200` B (and `sal-head.film.glb` unchanged at `5,451,236` B, SHA-256 identical to `ae31794f1`).
- **(e) Own test files**: each of the 17 `tests/head.sal-*.test.ts` files run alone against the clean committed tree with zero timeouts lengthened and zero scratch paths read, matching `ae31794f1`.
- **(f) Cigar before upper teeth row**: re-read on the rough build (exact point-to-triangle clearance, triangle-triangle crossings, and whole `UT_AABB` box across `REST`, `LAUGH`, `SMILE`, `SPOKEN`) and mailed as it reads.
