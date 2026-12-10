# B5917 — One-Draw Rough Cigar Scratch Build Bars

Date: Dec 10, 2026 (9:27 AM MT ruling B5917)
Base commit: `ae31794f1` (`public/assets/men/sal-head.rough.glb` blob `d2ad543d820bd95df89b38075a42bc788c0f46f8`, `3,397,200` B; `public/assets/men/sal-head.film.glb` blob `eacc94c4bab062a1da954899cd19a18cf9c9ef3b`, `5,451,236` B)

Scope: ONE scratch build on `public/assets/men/sal-head.rough.glb` over `ae31794f1` as proposed in B5914 (5):
- Merge `cigar` (`506` pts / `520` tris) and `cigar_3` (`129` pts / `224` tris) into one mesh primitive (`635` pts / `744` tris) with **`cigar_3` indices FIRST (`0..671`) and `cigar.001` indices SECOND (`672..2231`)** so `cigar.001`'s 1 coplanar ash triangle wins the `GL_LEQUAL` depth tie identically to `ae31794f1`.
- Combine `cigar_atlas_base` (`512x256`) and `cigar_ember_base` / `cigar_ember_emit` (`256x256`) into a **`1024x512` atlas with a `>= 64`-texel `#000000` moat** around the ember tile in `emissiveTexture` (and edge-replicated padding in `baseColorTexture`), plus a `metallicRoughnessTexture` preserving `0.88` roughness on `cigar.001` and `0.92` on `cigar_3`.
- `public/assets/men/sal-head.film.glb` is NOT touched (byte-identical to `ae31794f1`, `5,451,236` B). No mouth-piece row is changed. No bar, pin, or limit is moved or reworded. Named to no one, placed nowhere.

Every bar below must be met on the clean committed scratch build (zero uncommitted changes); if the px bar is NOT MET, close the build by name with its cause and make no third cigar build without the lead's word:

- **(a) Rough head draws**: `4` against `4` (`head`, `eyeball_L`, `eyeball_R`, `cigar_3`; `0` extra draws added).
- **(b) Merged cigar & head counts**: `635` points and `744` triangles (`506 + 129` points, `520 + 224` triangles), true counts reported beside them; rough head total triangles `<= 14,000`; `head` mesh vertices `<= 8,000` (unchanged at `6,525`); protected rough head vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` untouched; `_PART` `1..5` untouched.
- **(c) Pixel diff against `ae31794f1` in the same four views**: rendered on `sal-head.rough.glb` from the seat (`fov=38°`) and close (`fov=14°`), at rest and at the laugh's peak (`F1.03` curve index `13`), across all `480x360` pixels: count of pixels with `max(|dR|, |dG|, |dB|) > 8` (of `255`) must be **`0`** in all 4 views (`rest_seat`, `rest_close`, `laugh_seat`, `laugh_close`). Report max channel diff and count `> 0`.
- **(d) File sizes**: `public/assets/men/sal-head.rough.glb <= 3,397,200` B; `public/assets/men/sal-head.film.glb` unchanged at `5,451,236` B (SHA-256 identical to `ae31794f1`).
- **(e) Own 17 test files**: each of the 17 `tests/head.sal-*.test.ts` files run alone against the clean committed tree with zero timeouts lengthened and zero scratch paths read, with no row red that is green on `ae31794f1`.
