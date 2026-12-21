# B15296 — U leaned watch, both eyes

The whole dial, four numerals, hands and separate cuff button are visible in the [left](dial-left.png) and [right](dial-right.png) images before the finger approaches. In the earlier [T visit](https://github.com/BrandonChurch93/VR-Poker/tree/029b547c1dc2dbd6824e615db311f5e9e2bec620/deliver/looks/B15273) the cuff covered nearly all the face. This uses the same head and wrist targets, not the same game tick, room action or renderer. The new visit happened during the introduction, without waiting for the ante.

| State before readback | Tick | Fingertip to glass | Evidence |
|---|---:|---:|---|
| Lean, hand still clear | 112 | 231.424 mm | [Stereo dial](dial-stereo.png), Help closed, computed cuff travel 36 mm |
| Approach | 184 | 80.000 mm | No touch, Help closed |
| Contact | 224 | 15.000 mm | [Stereo contact](contact-stereo.png), touching watch, Help since 196 |
| Hand withdrawn | 376 | 231.424 mm | [Stereo clear](clear-stereo.png), no touch, same Help since 196 |

The three 1280×720 PNGs are direct reads from the active XR canvas. Each pair of 640×720 eyes splits the full image at its midpoint without resizing. Milestone reads precede grip and still callbacks; after-reads at 136, 248 and 400 bracket the captures. These are sampled observations, not a complete event trace or a physical headset test.

## Run record

One local visit, job 76629, Dec 20 2026 20:09:52–20:14:47 MT. Estimate 6 min, hard limit 12 min, exit 0, 290.258 seconds in visitor, 16 GiB free at start. Chromium 159.0.8154.6 SwiftShader, Playwright, IWER 2.9.2 external Meta Quest 3 stereo controller profile installed before load. One trusted Sit, live rough seed 1987, no autoplay, 101 responses all 200, no recorded request, page or console errors or context loss. No GPU service, app edits, injected world state, pump or clock changes.

The [visitor](visit.mjs) applied [device](device.js) inputs and [targets](pose.json) from B15273. Head [0.085, 1.155, 0.685] m, yaw −0.27, pitch −0.48 radians. Raised for 38 ticks, settled at least 18 ticks. Offline geometry from the exact checkout calls watchWrist with observed shown wrist (actual wrist fallback) and body/head lean. It solves the right controller position using the current watch button and index curls. [Raw record](result.json) includes input hashes, observations, HTTP status, computed poses and PNG hashes. [Console](visit-A.log) is the original visitor output.

Clean before and after: e6b26b725ec65f1f303e1af50750f91687817a7a tree 7c588a96d102e66feeffc865402de0ae9dc01804. External picture copies verified against tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. B15301 type and shader job 94446 success reported by package operator, host record 14/14. Metadata SHA256 496032e49fecb81c3797c7878eafc7105c516cc140e8881673d3f6412ac8a4f7. First local join rejected before extraction due to checksum output in the stream. All seven parts checked separately; ordered binary join verified at 143964160 bytes, SHA256 f7d49e6a53c8a8e3e10ed2cc5fb0acc29d9811d16307fcab21c557f593f9f1c4. Only the verified archive was extracted once into an empty serving directory.

Standalone embedded site, 127 files, 143847279 bytes, siteHash bc579257f2c3f8049f0764dbc8810e1cf316fe4623f5be956f16abc86d10cc81. Every row of site.tsv (SHA256 2c5056631965c76a572beb1ad33ce9dd388775b679af65996c7cf97e58902f5e) checked. Index matched clean stamp 782b6944083f03d1d7cc0d8173da7824ad34d13d786c7defc2b2198498ea8bff. Served over loopback only. No deployment claim.
