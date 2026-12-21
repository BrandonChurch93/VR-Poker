# Y unfiltered suite preflight — deferred

Static inventory only, 21 Dec 2026. No suite start, gate, build, model fetch or new browser visit. [Y](https://github.com/BrandonChurch93/VR-Poker/commit/be61dcd31b388503a3d80c32b745618ba23bf5f3) tree `50f01b38c448aaff52d2571f04426ffd458b272e`, sole parent `6a079079debe33207f3134b72289507f734b856f`. [B16115](https://github.com/BrandonChurch93/VR-Poker/blob/3b7055947d0759e65f3a6d16c16b866e35e39e55/tests/B16115/README.md) was one typecheck and one selected 11-file unit start (114 passed), not a full attempt.

## Candidate stock checkout

The existing sparse tree had 8,686 tracked files. These are the **combined** non-cone patterns, one per line, for a fresh checkout including the additional known inputs. This is a conservative set, not proof of every dynamic read.

```text
/*
!/*/
/config/
/kit/
/parts/
/public/
/script/
/scripts/
/sound/
/src/
/tools/
/tests/
/audio/
/pipeline/**/*.mjs
/pipeline/**/*.js
/pipeline/**/*.ts
/pipeline/**/*.mts
/pipeline/blender/
/pipeline/faces/
/pipeline/format/
/pipeline/hands_intake/
/pipeline/heads/
/pipeline/mouth/
/pipeline/sound/
/pipeline/table/
/pipeline/look/film-lab-record.json
/pipeline/look/bench/hands_tools/skin_measure.py
/pipeline/look/bench/shop_corners/
/pipeline/look/bench/shop_paper2/
/out/night/
```

Untruncated subtree metadata against the sparse index: 3,330 audio files, 2,814 pipeline files outside look, 20 look inputs and four kept night files. **6,168 additional paths, 602,902,474 raw bytes**, before Git storage, history and temporary outputs. This includes the sound cuts, sources and records, baked faces, mouth pieces and fits, film Lab hashes, shop pixel cuts and night transcripts. Do not regenerate pinned data. Free at inspection: 12,436,471,808 bytes. Require at least 5 GiB immediately before each authorized launch.

## Historical objects and checks

Each revision needs both `public/assets/men/<man>-head.film.glb` and `public/assets/men/<man>-head.rough.glb` readable by Git. All three commits exist upstream but were absent locally. The [current byte record](../../pipeline/mouth/built/bytes.json), not older comments, sets the mouth pins.

| Revision | Man | Consumer |
|---|---|---|
| 135e59528a2035c938f6c7586e23d81595e27f89 | donnie | [Mouth bytes](../pipeline.mouth.bytes.test.ts), required |
| 73f2fef2006f57ebd085043ffa7f18bd75cc133a | sal | [Forehead](../head.sal-b3004-forehead-unchanged.test.ts), required |
| 7396dda57a3dfc869c8a2149048277dad556570c | sal | Mouth bytes, stock skip if absent |

If separately authorized, only the shallow commit trees and six named blobs are needed for these reads. With lazy fetching disabled, verify each revision and path via Git cat-file and compare the mouth inputs' SHA256 against the record. Check HEAD, tree, sole parent, clean status, and all 14,854 materialized files against index blob IDs. Verify lock versions, Python/NumPy/Pillow, FFmpeg, pinned Chromium and the 15/15 object-based working copy under out selected by VRPOKER_REFERENCE_COPY. Never materialize originals. Optional local prerequisites absent: [pinned pronunciation dictionary](../pipeline-faces.test.ts) and [Blender with ICT-FaceKit](../look.rides.test.ts). Preserve stock conditions and report skips separately.

## Why deferred

[Stock configuration](../../vite.config.ts#L352-L390) selects 1,972 TypeScript and two pipeline files: 1,848 unit, then 33 nights and 93 browser files, each latter group serial. Some tests start [loopback Vite](../page.bust.test.ts#L20) and draw in Chromium. Peak concurrent drawing is unverified. A [frozen-commit suite](../../kit/09-QA-GAUNTLET.md#L85) is distinct from closed discretionary seed 1987 and alternate explorations. It does not reopen them. Check the shared attempt ledger and obtain independent clearance before any start.

Earlier trees, not Y: [611-file unit group, 3,498 s](../../kit/PROGRESS.md#L842); [405-file whole, 4,955 s](../../kit/PROGRESS.md#L972); [5.5 hours was an estimate](../../kit/PROGRESS.md#L788). No reliable Y time measured. The remaining 74 minutes could not responsibly accommodate a multi-hour run and its dedicated process-group deadline at most twice the declared estimate. Do not launch an incomplete checkout, relax timeouts, or infer a gate result.
