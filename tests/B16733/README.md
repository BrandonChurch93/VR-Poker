# B16733 · Two mouse throws to Vince

**The reach survived both paid throws.** In [image 2102](06-sibling.png) the red flight and brass shaft now meet the raised fingers, rather than floating above the hand as in [B16708](https://github.com/BrandonChurch93/VR-Poker/blob/4e5d496668565b6ef78d6bca8e96209cd8bb13b1/tests/B16708/06-sibling.png). The thumb is still far from the dart. This is evidence of an index catch, not a thumb-and-index pinch. In [image 1580](04-reception.png) Sal's caption covers most of the first receipt; that screenshot alone cannot establish contact.

## What happened

[Clean development source](https://github.com/BrandonChurch93/VR-Poker/commit/edca8df729a99e8aea8b23bd44518634c69ebfeb), tree `f1a3d798c248b9df1a20025d5cab532ac6c10795`, [standalone stamp](build-stamp.json). One new live night.later, seed 41, fresh local Chromium 159.0.8154.6, SwiftShader, stock muted launcher, 1280 × 720. [Visitor](visit16733.mjs) used the [B16708 mouse sequence](https://github.com/BrandonChurch93/VR-Poker/blob/4e5d496668565b6ef78d6bca8e96209cd8bb13b1/tests/B16708/visit16708.mjs) with fresh screen projection; no replay, forced state, synthetic hands, camera changes or poses. Its [inputs](inputs.json) after Sit down were compared only after completion: both logs hash to `adfa73cb4e775d7e6113fc6eabdb7e83c21dd5b19b89d0298f511af973e32a95`.

The house card [spent two stacks](rows.json) at 651. Three [served darts](served.json) lay at rest by 1238; only the first two were picked up. All ticks below are completed events, i.e. state tick minus one. The [204 consecutive samples in two windows](trail.json) cover 1538–1639 and 2060–2161 without mismatched state, image or geometry indices.

| Dart | Mouse up | Incoming | Asked / hit Vince | Held / palm | Throw | Board |
|---|---:|---|---:|---|---:|---:|
| [bought.1](throw1.json) | 1538 | 1563–1577 | 1578 | 1579–1602 | 1603 | 1615 |
| [bought.1.2](throw2.json) | 2060 | 2085–2099 | 2100 | 2101–2124 | 2125 | 2137 |

Both native dartApproach rows advanced through shares 0.2, 0.4, 0.6, 0.8 for 4, 4, 4, 3 incoming ticks, then 0.8 asked for one tick and 1 held for 24 ticks. They cleared at throw without a return phase. The [digest](digest.json) records each range, not a prediction of what should have run.

Vince remained idle throughout the first window and through 2101 in the second. No cuff action, busyUntil, queue, awaits or carried object interfered. At 2102 the inbox and replies.waiting show the lean-in for H2.04 / temper.vince.2, cue 2101. At 2103 the action is lean in and the gesture exists; the row at 2127 adds since 2128. The held finger stayed at the dart even through this change. No claim about an already-busy or cuff-shooting Vince.

Each catch.palm request was from Vince at its own held.since and held.from. Both stuck.from and fromTick equal the associated held.from and throwTick. Each darts.board request was from dart at stuck.tick and stuck.p. All four request deltas and both throw-origin deltas are 0 mm, no bounce. Playback and real-time comfort are unknown. The [same visit](summary.json) continued through a single ante and deal to [state 2993](08-poker.json), without page errors. The visitor's pass flag covers gameplay and requests, not geometry or appearance.

## What touched

At each active step, the visitor used the stock clock's step(1), waited for native drawing and read back scene matrices via vrPokerWorld.lights.group. It never updated the scene. It read vince.built, the unique active shop holder for that ID, and visible mesh vertices transformed by getVertexPosition and matrixWorld. The [raw gzip JSON lines](geometry.ndjson.gz) retain triangle indices, dominant labels and world-space metres. Visibility means object and ancestor flags, not freedom from screen occlusion.

| First held image | Holder to held.from | Wrist bone to centre | Index_3_R to centre | Estimated index skin gap | Estimated thumb skin gap |
|---|---:|---:|---:|---:|---:|
| [1580](04-reception.json) | 0 mm | 175.447 mm | 0.000053 mm | 0 mm | 79.155 mm |
| [2102](06-sibling.json) | 0 mm | 175.447 mm | 0.000052 mm | 0 mm | 78.586 mm |

Direct whole-hand to moving dart gaps at the two impact events were 21.574 and 22.280 mm, not zero. At both throw events, the direct index gap was zero. During the intervening holds the separate moving mesh contributed zero visible triangles, consistent with [resting geometry batching](https://github.com/BrandonChurch93/VR-Poker/blob/edca8df729a99e8aea8b23bd44518634c69ebfeb/src/shop/draw3d.ts#L2586-L2621) and [the held proxy](https://github.com/BrandonChurch93/VR-Poker/blob/edca8df729a99e8aea8b23bd44518634c69ebfeb/src/shop/stuck.ts#L468-L473). Direct held surface gaps are therefore **unknown**, recorded as null, not zero.

For the separate estimate, [offline arithmetic](digest.mjs) uses that same dart's 132 actual hit triangles at the unchanged centre against each held frame's live hand. It checks the constant held quaternion and transforms the hit vertices into that frame: all six bounds match a 140 mm dart with rolled fins within 0.000002 mm. This supports rigid reuse, not direct observation of the batched triangles. [Unsigned surface distance](separation.ts) follows [B16713](https://github.com/BrandonChurch93/VR-Poker/blob/470808f7c6f03beccea596f7e36baf64c30404c7/tests/B16713/skin.test.ts#L16-L109): 994 right-hand triangles, including 154 index and 118 thumb triangles whose three corners all have that digit's dominant bones. The digest includes face witnesses. Over 48 held rows the largest live index-bone error was 0.000108 mm rounded up; estimated index distance stayed zero while thumb distance ranged 74.070–79.155 mm. Zero permits contact or crossing, not a measured penetration depth or proof of grasp.

## Record

21 Dec 2026, America/Boise. Three starts, no retries remaining. Setup began about 09:27 (9 min estimate, 18 min cap; over 17 GiB free); detached copies verified 15/15 before and after. [Start 2](build33.log), 09:27:49–09:27:53 (180/360 s, 1.25 GiB projected), failed on missing sparse emulator and pipeline imports. Those tracked dependencies were included for [integrated start 3](start3.log), 09:28:30–09:45:40 (900/1800 s, 3 GiB projected, 16.14 GiB free). Stock npm run build then one browser visit, serial. Logs omit trailing spaces. No new release or deploy.

For provenance, the visitor and separation module ran from out/work/tests/B16733 against the clean built site before evidence was committed. The two native PNGs are untouched. Other numbered JSONs mark observation points without PNGs. The offline digest reads the saved trail and geometry only, writing to a new digest.json beside them. [SHA-256 inventory](SHA256SUMS) covers the submitted files except itself.
