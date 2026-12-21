# B16217 — offline head translation

Tested product c929271d399d4525e66ba2418a896f3c59b856ce (tree 467c50a594affc3647277cbc05dcf42147b7e47d) against AI 04558ed03a54a82bb3687d14c869b74be0e0c641 (tree 102dab14859aff35d4e47778cfc1f4b4ae4134a2). The only product delta is [mixer.mjs](../../tools/lib/mixer.mjs#L697) plus [five additive tests](listener.test.ts). This receipt and its attachments are not product inputs.

## Bounded starts

Dec 21, 2026, MST. Guard: at least 5 GiB = 5,368,709,120 free bytes before setup and tests. The approved copy was external, checked 15/15 at setup and again in start 3. No extra invocation.

| Start | Time | Free bytes | Estimate / kill seconds | Elapsed seconds | Result |
|---|---|---:|---:|---:|---|
| 1 | 03:39:57 | 12,413,657,088 then 11,672,309,760 | 180 / 360 | 26.550 | Sparse AI + locked npm ci, exit 0 |
| 2 | 03:40:49 | 11,305,914,368 | 60 / 120 | 4.109 | [Collection failed](collection.log), 0 tests, exit 1 |
| 3 | 03:41:42 | 11,305,902,080 then 11,305,746,432 then 6,914,363,392 | 120 / 240 | 122.650 | [47/47](final.log) in one serial run, exit 0 |

Start 2 targeted tests/B16217/listener.test.ts on AI. The stock listener import reached src/faces/rest.ts and a missing pipeline/blender/sal/sal.json. This was not a behavioral red. Start 3 added the five known sparse inputs, then archived **only** the two named AI modules from HEAD before the patch was committed. Both object IDs were checked against HEAD before Vitest. The two-file archive triggered a large Git pack download in the blobless clone; prefer extracting individual blobs for a future reproduction. Logs omit terminal color escapes and trailing whitespace.

## Final invocation and provenance

The [comparison harness](comparison.ts.txt) was a temporary test at tests/B16217/comparison.test.ts in start 3, not needed by the permanent tests. For reproduction use a new checkout of the product revision, locked dependencies, verified external copy, and the harness at that original path. The archive command below names AI explicitly in place of the then-HEAD. Preserve the same disk guard and 240 s group cutoff.

```bash
git sparse-checkout add /pipeline/blender/{donnie,sal,vince}/body.json /pipeline/blender/sal/sal.json /pipeline/heads/vince/presets.json
mkdir -p out/work/b16217
ai=04558ed03a54a82bb3687d14c869b74be0e0c641
git archive "$ai" tools/lib/{mixer,levels}.mjs | tar -x -C out/work/b16217
for f in tools/lib/{mixer,levels}.mjs; do
  test "$(git hash-object out/work/b16217/$f)" = "$(git rev-parse "$ai:$f")" || exit 1
done
sha256sum out/work/b16217/tools/lib/{mixer,levels}.mjs tools/lib/{mixer,levels}.mjs tests/B16217/*.ts
(cd "$VRPOKER_REFERENCE_COPY"; sha256sum -c MANIFEST.sha256)
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/tools.{places,room,duck,duckfurther}.test.ts tests/B16217/{listener,comparison}.test.ts
```

The [run log](final.log) records both module SHA-256 pairs and harness hashes. The same stock listenerOf and constant 0.125 Float32 samples drove both mixers. Vitest ran duck 13, places 15, room 8, duckfurther 5, listener 5 and differential 1. No changed tests or settings in the stock four.

## Observations

- At ticks 4, 4.5 and 5, Sal left minus right stayed −0.0727047995 on AI. The patch gave −0.0727047995, 0, +0.0727047995 as the listener crossed from left to right of the fixed mouth. Largest adjacent ear step divided by initial stereo norm: 0.000740419; maximum relative norm error: 1.004e−7. There were 17 head reads over 16 ticks. This measures continuity, not a listening trial.
- Loop gains at 2, 3.5, 4, 7, 9, 11, 12, 13: AI [1, 1, 1, .25, .25, .25, .125, 0]; patch [1, .75, .5, .25, .5, .5, .25, 0]. Gain set at 7, stop at 11 with two-tick fade. The stationary same-key replacement, gain and stop fixture matched byte for byte: SHA-256 of left then right c7f22a231a07bcb60a7f9c766ba2d13b8059625617f2eae88574cba2d12dcb5d.
- [Mixer](../../tools/lib/mixer.mjs#L708) consumes due changes before placement, keeps the event place for reporting, and uses the same source for both listener endpoints. It normalizes the interpolated pair only on moving intervals and applies distance only to falling classes. Pre-roll, centered room tone in both modes, deterministic repeats and the peak ceiling have direct checks.

## Production path — static inspection only

[Phase 7](../../tools/phase7take.mjs#L413) installs the lean source when enabled and [records changed slices](../../tools/phase7take.mjs#L448), including [hands](../../src/capture/worldtake.ts#L207). [Clip](../../tools/clip.mjs#L820) passes the take and span to mixTake before holdPeak; [joined clips](../../tools/joinparts.mjs#L111) pass the whole take. [listenerOf](../../tools/mix.mjs#L298) prefers head track XYZ, then hands.head.p slices, else a fixed seat. [mixTake](../../tools/mix.mjs#L513) hands that function to renderMix for the full take before cutting and edge fades. No claim about a rendered export, live playback, yaw, HRIR, moving mouth anchors or headset perception. No browser, media generation, paid calls, or full render.
