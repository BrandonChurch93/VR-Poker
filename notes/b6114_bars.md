# B6114: Sal Rough Eyeball v30 Mend — Bars & Forecast

Branch: `scratch/sal-rough-eyeball-v30` (cut from `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`).
Build step: No build step in the tree makes or regenerates `public/assets/men/sal-head.rough.glb`'s eyeballs. The mend is applied by `scripts/mend_sal_rough_eyeball_v30.py`, committed beside `public/assets/men/sal-head.rough.glb`, moving vertex `30` of `eyeball_L.001` and vertex `30` of `eyeball_R.001` onto the sphere (`r = 21.544 mm`) below the `v17–v18` ring with matching outward unit radial normal `pos / |pos|`, and nothing else.

## Bars

- **Bar 1 (Winding)**: Both `eyeball_L.001` and `eyeball_R.001` in `public/assets/men/sal-head.rough.glb` read `428 of 428` outward triangles (`0` inward) by the joiner's winding rule (`dot(face_normal, face_center - bbox_mid) > 0`).
- **Bar 2 (Scope)**: Only vertex `30` (`POSITION` and `NORMAL`) on `eyeball_L.001` and vertex `30` (`POSITION` and `NORMAL`) on `eyeball_R.001` change in `public/assets/men/sal-head.rough.glb`; all other 301 vertices per ball, all indices, UVs, textures, and all head-mesh bytes (`_PART 0..5`, 7 protected rough vertices, all morph targets) remain byte-for-byte identical to `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`.
- **Bar 3 (Budget)**: `public/assets/men/sal-head.rough.glb` stays `3,397,200 B` (`<= 3,397,200 B`), `0` new points, `0` new triangles.
- **Bar 4 (Eye/Blink/Orbit Guard)**: Every Sal rough eye, blink, and orbit row green on `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` stays green, with `0` eyeball leak at full blink (`w = 1.0`).
- **Bar 5 (All Sal-Head Test Files)**: Every row of every test file that reads Sal's head, each file alone, read before on `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` and after on this scratch branch, each row by name; any row that pins `sal-head.rough.glb`'s bytes or hash is forecast red by name below and left as it stands, with no pin written.
- **Bar 6 (Other Tracked Files)**: `public/assets/men/sal-head.film.glb` and every other tracked file (aside from `public/assets/men/sal-head.rough.glb`, this bars note, and `scripts/mend_sal_rough_eyeball_v30.py`) remain byte-for-byte identical to `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`, by hash.
- **Bar 7 (Twelve Rough Still Pairs)**: Twelve pairs of stills on the rough tier, before (`0743e0b4`) and after (scratch), from trees differing in `public/assets/men/sal-head.rough.glb` alone: at rest, blink half, full blink, at his cards, smile, and laugh peak, each close at `13.3°` and from the seat at `70°`; for each pair, print the count of differing `px` and the bounding box holding them.

## Forecast

- **New red rows forecast by name (pin rows left as they stand, no pin written)**:
  1. `tests/scene.sal.collar-cap.test.ts` -> `rough: the cap lies at the depth made for the rough head and the rough body of the tree (rough.cap.json)` (pins `sal-head.rough.glb` sha256 in `src/scenes/sal/built/rough.cap.json`).
  2. `tests/head.sal-b4038-laugh-lower-row.test.ts` -> `rough: the record speaks of the pair that stands (sha256 of sal-head.rough.glb)` (pins `sal-head.rough.glb` sha256 in `pipeline/mouth/built/sal.laughstrip.json`).
- **Pre-existing red rows on `0743e0b4` (unchanged)**:
  1. `tests/head.sal-b4038-laugh-lower-row.test.ts` -> `rough, level: the strip's width over the upper row's within 0.50 to 0.70 and its greatest height over the upper teeth's within 0.25 to 0.40`
  2. `tests/head.sal-b4038-laugh-lower-row.test.ts` -> `rough, seat: the strip's width over the upper row's within 0.50 to 0.70 and its greatest height over the upper teeth's within 0.25 to 0.40`
  3. `tests/look.rides.test.ts` -> `Sculpt.warp with no rides word is byte-for-byte identical with or without rest`
  4. `tests/look.rides.test.ts` -> `rides: true, rides: 0.8, ridesFromZ, and rest=None follow their exact formula`
  5. `tests/scene.sal.lip-rim.test.ts` -> `film: no two edge-joined lower-lip vertices part by more than 3.0 mm at jawOpen 1 (baseline e8ca5442 had 334 of 767 within 3 mm)`
  6. `tests/scene.sal.rough-lid-dots-and-crease.test.ts` -> `B2474 (3)(a): rough outer upper-lid albedo has 0 dark dot dips (> 6 lum below 5x5 median) and smooth normals (p95 <= 30)`
  7. `tests/scene.sal.rough-lid-dots-and-crease.test.ts` -> `B2474 (3)(b): rough upper-lid meeting rim carries a dark lash-line crease (p10 <= 98 lum, contrast >= 28 lum, min >= 45 lum)`
  8. `tests/world.sal.bodymask.test.ts` -> `film Lab record matches current film assets and light settings`
  9. `tests/world.sal.bodymask.test.ts` -> `keeps Sal's rough tie, shirt, and vest within 6 Lab of film at rest and hand skin within 1.0 Lab of baseline`
- **Differing pixels from the seat (`70°`)**: `0 px` across all 6 poses (vertex `30` sits on the lower sclera behind the lower lid, below the `v17–v18` ring). **FALLEN (B6126 (1))**: measured `rest` `65 px`, `blink_half` `46 px`, `smile` `25 px`, `laugh_peak` `21 px`, `cards` `3 px`, `blink_full` `0 px`.
- **Lowest free disk**: `/` `>= 1,320 MB` free (stop floor `1,300 MB`; currently `1,332 MB` free; git objects `< 5 MB`); `/dev/shm >= 2,100 MB` free (currently `2,237 MB` free; all stills, logs, and scratch stay on `/dev/shm`).
