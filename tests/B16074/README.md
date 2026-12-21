# B16074 — Frozen payment controls

The first proof run passed 22 paired cases. Only the two positive cases changed, and only the position of one money.push changed in each. This tests the sound log, not a speaker, a mixer, audibility, or a whole-night hash.

## Scope

- V: 619f39edf7fe4176b8e9b39d88a35fed4cba5e40. Candidate: 5ca14a9a225317f5ee9ebfea832f401e537fb703, direct child with only src/sound/system.ts changed. The evidence branch is not the product under test.
- Each side read its own tracked public/audio/manifest.json via readTheList. Both reported 772 items, 635 of 657 lines timed and 597 word-time rows kept. Both money rows had four pieces and four ranked indices. No decoded files were needed.
- Seed 16074, tick 731. A frozen synthetic post-transfer stamp and an unrelated felt landing were cloned into each side. Each used a fresh random context, ordinary createSoundSystem initialization, stock soundMoneyLanded and one direct sound system step. No engine step, world replay, preset, render, install or product edit.
- The comparison covers all ordered events including the beds. It also checks that non-sound world state and inputs serialize unchanged. The event hashes in proof.log are SHA-256 over JSON.stringify of the complete V and candidate event arrays, in that order.

## Observations

The seat fallback was approximately [0, 0.74, 0.4] m. The one-stack ante moved to [-0.045, 0.743, 0.06] m (take 0, gain 0.168328); the four-stack raise moved to the paid centroid [0.0275, 0.746, 0.06] m (take 2, gain 0.367126). Both retained seat:You, tick, order and every field except at. Old pot money did not contribute.

The other 20 controls produced byte-identical event JSON: autoplay; shortcut receipt, shortcut press and move press; roll, surplus, change, roll broken; duplicate reader ID, duplicate object ID and missing ID; another seat and no payment; absent, stale or out-of-prefix stamps; unsettled, mixed, still-owned or moving money. No payment produced no push. A separate simultaneous money.drop was present once and unchanged in each pair. Negative controls include intentionally inconsistent stamps; they establish fallback under those inputs, not that a player can produce each combination.

## Execution record

1. Prep 1 (45/90 s): stopped at archive, exit 2, within the initial 10 s tool interval; exact duration not measured. The partial clone lacked an unrelated audio/LEDGER.csv object, df6b06200d52472d181840dd50b4418dd5252f08. Lazy fetching was disabled. Nothing extracted.
2. Prep 2 (45/90 s): 1.905 s, exit 1. Verified 705 tracked U files, copied the explicit paths, and checked each changed GitHub blob. Relative-path readback tried the enclosing repo root for audio/FORMAT.json and stopped. Both copies existed.
3. Prep 3 (5/10 s): 0.303 s, exit 0. Absolute path verification only. Both sparse roots had 705 regular files and every Git blob ID matched. No further prep.
4. Proof 1 (15/30 s): 1.914 s, exit 0. Each start required at least 5 GiB free and used a process-group KILL deadline. Free bytes before proof: 15,732,899,840. From the isolated staging directory, with matching pre-existing dependencies linked outside the two verified roots: `TSX_DISABLE_CACHE=1 node --import tsx ../../../tests/B16074/guard.mjs V C`. No proof retry.

## Source identity

The input inventory was git ls-tree -r of U ba78d060fb91e3c572c35cbac211088c4c00a130 for src, config, script, sound, audio/FORMAT.json, package.json, package-lock.json, tsconfig.json, public/audio/manifest.json, pipeline/blender/{sal/body,sal/sal,donnie/body,vince/body}.json and pipeline/heads/vince/presets.json. V changes only src/sound/PLAYED-SHOP-MUSIC.md and src/sound/PLAYED.md from U. Candidate replaces only V's system source. The inventory format is Git blob ID, tab, path, LF in tree order.

SHA-256:

- V inventory: ad0ec600ba350463d3fc1d7a93ee3e546b76f2bd4969032934bae43327bda289
- Candidate inventory: 305d3ec2bb081e102ecc8028feb2a624a7c12d965a7f77aea74d66861b39d822
- Both public/audio/manifest.json: 60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a
- Both sound/sounds.json: 34320dda5bf603acd3dd7060a9f9bdd593492c7ce166cf024078943b25c9754c
- guard.mjs: eb6b3f830d155a20c00bdace4ff34b9cc202f86fcc2649e7dce86356a22fec21
- proof.log: ad233f5f097e63f69c1d75a59156b298abe73b6378b8a7e03a2a9e8c921e97d3
