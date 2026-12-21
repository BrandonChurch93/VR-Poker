# B16310 · Where the voice stays when the head turns

No, the voice does not follow the moving Tripo mouth landmark. Across 374 sampled world states from three consecutive recorded lines, the panner stayed exactly at the unchanged play row. Every reverse seek reproduced the corresponding rig landmark exactly.

| R line | Post-step world ticks, inclusive | Samples | Median / max gap, mm | Max at tick | Max displacement from first, mm | Max head rotation from first |
|---|---:|---:|---:|---:|---:|---:|
| Vince E1.19 | 2398–2510 | 113 | 124.87 / 154.79 | 2508 | 151.59 | 48.47° |
| Donnie E1.20 | 2523–2660 | 138 | 97.72 / 140.58 | 2640 | 98.54 | 49.34° |
| Sal E1.21 | 2673–2795 | 123 | 56.45 / 112.28 | 2784 | 128.49 | 21.23° |

Gap is Euclidean panner-to-rig distance, not a claim that head rotation alone caused the whole error. The row is already offset at first sight. Positions are room metres; displacement is not accumulated path length. See [tick table](results/ticks.csv) and [full rows, rig attribution and summaries](results/observed.json). CSV SHA-256: `3716ee60920bd6243de9ca866b19d73eb814614fdb69de704dce1aba91c16758`.

## What was observed

[Product](https://github.com/BrandonChurch93/VR-Poker/tree/e021abdcc50dc6de3d84a903b261fc0502514b12), tree `c1985023b34f4e961de945a7b70ab92b5bb64c11`. [Existing R scripted recording](https://github.com/BrandonChurch93/VR-Poker/blob/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025/preview01.wholehand.take.json.gz), gzip blob `efd7d68f7c8b8c0f04b1fc685c575e15bdedfacc`, uncompressed SHA-256 `e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80`. Start 2078, 60 Hz. No new gameplay or edits to the recording.

- [Observer](observe.mjs) reads stock worldAt and uses the original row when it first appears, after the step from T to T+1. It passes a stable one-row projection, not the entire soundscape, to createPlayer.sync. The player sees the original world mode, listener and motion. A preloaded loader adapter supplies each shipped Opus file decoded to memory and the original manifest data. FakeAudio records the connected source → panner → destination graph, not sound. One start, key sounding and one reachable panner required each sample. No mix, render, browser, device, listening judgment or assertion about the historical WAV.
- Offset i samples the player's graph at i/60 seconds while less than decoded duration, against world tick T+1+i. Talk start/end ticks in JSON are script-state boundaries, not an audio gate. In particular Sal's 2.04 s includes offset 122 (world 2795), one state beyond talk end 2794. His peak precedes both. Durations include quiet samples.
- [systems.ts](../../src/core/systems.ts) registers [soundPlaces](../../src/scenes/sal/puppet/rest.ts); [places.ts](../../src/sound/places.ts) favors registered coordinates. [system.ts](../../src/sound/system.ts) writes speaker.mouth once. [player.ts](../../src/sound/player.ts) movingSource tracks thing: and hand:, not line mouths. This is distinct from listener tracking and from jaw/loudness synchronization.

### Entry points at this pin

[createPlayer](../../src/sound/player.ts#L364) → begin (803, initial row placement 870, moves 935) → sync (1366, follow loop 1455–1467). [mixTake](../../tools/mix.mjs#L676) → sourceTrackOf (421–435, no keyed speech branch) → [renderMix / voicesOf](../../tools/lib/mixer.mjs#L468) (track requested at 488). Mixer path inspected only, not run. Observed JSON SHA-256: `016343e6f2bbfbbf952dd2ad8c4763b7ef18ab583e0905d2d1dc67d9dad12308`.

## Rig attribution

The [actor loader](../../src/capture/studies/actors/index.ts) identifies the shipped body and Tripo head pair, not the stand-in. [Live lazy read](../../src/scenes/sal/puppet/drawnhead.ts) is non-enumerable. This replay uses the [existing reconstruction pattern](../../src/scenes/men/lineplay.ts) on complete world slices and reads the per-man built headDrawnAt(...).mouth. It does not use serialized puppet mouth coordinates or infer a mouth from box center alone.

- [Vince and Donnie](../../src/scenes/men/headsum.ts): measured film front lip from [lips.measured.json](../../src/scenes/men/lips.measured.json) in mm, transformed by the actual head pose and body corrections. Both film and rough head SHA-256 values match their measurement records. Independently reading the pinned film GLBs with [lipsReaderOf](../../src/scenes/men/holds.tool.ts) on the unposed isolated heads gives distances **0.807 mm Vince, 0.041 mm Donnie** from the shipped landmarks. The generator measures seated at tick zero, not the isolated neutral pose. These are comparisons, not identical vertices or error bounds.
- [Sal](../../src/scenes/sal/built/headdrawn.ts): [headsteps](../../src/scenes/sal/built/headsteps.tool.ts) carries the cigar's near end in head bone coordinates. Re-reading this point on the joined pinned film head and body at the places pose differs by **0.038 mm** from the rounded table. It excludes lip ride. None of the three rigid anchors claims to be a per-frame deformed lip surface.

## Reproduction and scope

Use the pinned product with this proof folder, project dependencies, shipped audio, faces, both head tiers and Sal's film body. On Node 20.20.2 with FFmpeg, after the disk and separate reference-copy gates, run `node_modules/.bin/tsx tests/B16310/observe.mjs /path/to/uncompressed/R.json /new/output/directory` from root. Compare the CSV digest and JSON. [Setup](setup.log) #1 took 13.46 s (180/360 s); [measurement](run2.log) #2 including film materialization took 9.77 s (90/180 s). No third start.

Possible follow-up, not implemented: resolve active keyed line positions at the current drawn tick from the live read or the replay sum, both on start and subsequent sync. Preserve the original row and last valid point through unavailable states and release tails. A row-only offline projection cannot recover head motion: full-world parity would need a separate world-aware test. No player, mixer, gameplay, timing or asset change here.
