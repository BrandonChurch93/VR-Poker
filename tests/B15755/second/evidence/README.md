# B15755 second start · Smoke-edge evidence, repeatability gate failed

**Incomplete.** The same 519 positions are black in all five stock frames and nonblack in all five guarded frames. The two controls drawn before observation also differ from each other within each build. The [locked protocol](../README.md) requires exact repeats and no changes outside the invalid mask. Neither condition held. No tolerance, pixel exemption, replacement control or pass is inferred.

## What is visible

Open [stock A](A.png) and [one-line trial B](B.png) whole at 1280×720. In A, paired dotted lines rise from the ashtray across the table and kegs, and from Sal's cigar across the pink door. In B the black outlines are absent, while the pale smoke inside, the hands, cards, men, walls and room remain visible. All ten uncut images were opened. This one fixed camera does not establish behavior at any other tick or on a headset.

The [recorded setup](receipt.json) was one NVIDIA Tesla T4, ANGLE, rough game capture, hand.before-draw, seed 1987, tick 4416 throughout. The two thread passes use highp float, four actual scene samples, a single sample buffer, normal source-alpha RGB blending and depth writes off. The recorded program hashes after normalizing only the guard, uniforms and draw states matched across the four observed draws. This was not a mediump declaration. The [A and B seals](worker.json) match the [first start](../../first/worker.json).

## Pixel accounting

The [O1 readback](pixels.csv) records 519 positions with mask 15 in A, meaning NaN in all four channels of the resolved linear grade input. All 519 became finite in B. The A display was exactly black and B nonblack at each position. There were no invalid B positions and no new black positions on this comparison. These are observations of a resolved texture, not a direct measurement of the fragment interpolant or of the internal power operation.

The mask spans 326 scanlines. In top-left coordinates, 345 pixels are on the ashtray side (x 453–543, y 120–558) and 174 on the cigar side (x 691–788, y 83–308). The same positions were checked on every recovered display, not just those with observer hooks. The cold and subsequent unhooked images preserve the same black/nonblack split. Only O1 has a returned per-pixel nonfinite mask; no such mask is assumed for the other draws.

| Draw | Stock | Trial | Display changes vs own C1 (A / B) | A vs B total | A vs B outside O1 mask |
| --- | --- | --- | ---: | ---: | ---: |
| Cold, no hooks | [A C0](A-C0.png) | [B C0](B-C0.png) | 22 / 29 | 547 | 28 |
| First steady, no hooks | [A C1](A-C1.png) | [B C1](B-C1.png) | reference | 550 | 31 |
| Second steady, no hooks | [A C2](A-C2.png) | [B C2](B-C2.png) | 19 / 28 | 537 | 18 |
| First observed | [A O1](A.png) | [B O1](B.png) | 21 / 23 | 540 | 21 |
| Second observed | [A O2](A-O2.png) | [B O2](B-O2.png) | 18 / 22 | 551 | 32 |

Every comparison against its own C1 changed some display pixels. In these eight comparisons the largest absolute change per RGB channel was 1 out of 255. The same maximum holds outside the mask in each of the five corresponding A/B pairs. That is descriptive, not an acceptance tolerance. There are 62 distinct positions that vary within one or both arms, 58 even excluding C0. All 21 outside-mask O1 display differences also vary within an arm with C0 excluded. One variable position is inside the mask: at (535,540), B C1 RGB (104,111,73) became (105,112,73) in B O2 and remained nonblack.

The recorded O1 comparison also has **388 linear changes outside the mask**, including the 21 display differences. The other 367 were not visible after grade. Full linear planes were not returned; no numerical size or cause is assigned to those differences. O1 and O2 linear hashes differ within each arm. The exact control failure is not limited to a cold draw or observer hooks, since C1 and C2 differed on both stock and trial. Twelve of the 21 O1 outside-mask display changes are near the left glass (x 436–461, y 456–488). This spatial grouping is not proof of which surface, shader or resolve stage introduced the variation.

## Interpretation and limits

The one-line guard has strong evidence for removing the visible smoke-edge fault in this specific view: the on-screen black trails coincide with the stock NaN mask, the guarded frame has no invalid pixels, and the visual split is present before hooks too. The apparent precision of the fragment shader does not prevent a boundary interpolant from leaving its nominal domain. This does not establish bitwise equivalence of the rest of the frame, identify the exact operation that first generated NaN, or satisfy the join requirements.

Recommendation: hold the remaining start. A second ordinary draw is already known not to repeat exactly. Reading resolved color before the smoke and drawing over it would lose individual MSAA color, coverage and depth information; that would change the case. A new experiment needs a defensible way to hold the original multisample inputs fixed or independently isolate the source of the repeat differences. No change to the gate or runtime is made here.

## Verification and custody

The operator used the [frozen second observer](../observe.mjs) at aea129b8c578432b2aefa7f9e220c26200dca55f. The returned packet was 1,140,303 bytes. The operator performed one offline [recovery](../recover.mjs) in Node 20.20.2. [Verified hashes](verified.json) distinguish original browser PNG digests from the repacked lossless displays. O1 is named A.png or B.png. [SHA256SUMS](SHA256SUMS) covers the 22 delivered files, not this later review.

Independent read-only review verified the original transfer archive SHA-256, 83cf64fc73befdeee837c609738a3c880be15b6c23a9e64b7fcc15f6988efe02, the 22 file digests, and every worker-returned digest. ImageMagick decoded each delivered PNG to bottom-up RGBA8. All ten raw digests and ten repacked PNG digests matched. For each of the eight gzip deltas, the uncompressed SHA-256, index order, pixel count and old/new four-byte values were checked against the corresponding decoded displays. All matched. The full-frame table above was recomputed from those decoded bytes and the O1 mask, without drawing anything again.

Operator-reported times, Dec 20, 2026 Mountain: staging 11:36:56 PM, submission 11:37:15 PM, worker start 11:37:22.311 PM, terminal result seen 11:38:18 PM and explicit stop acknowledged 11:38:23 PM. Observer 40.769 s, worker 48.408 s. Offline verification 11:38:36 PM. Exit 1, partial, no overrun or retry. Two starts used.
