# B16453 · Where the desktop frame goes

MEASURED in visible sandbox Chrome: a drawn callback returned in **15.6 ms** at the default backing size, then **3,517.5 ms** elapsed before the next game callback (medians). A held callback, with no new picture submitted, was followed by only 1.6 or 7.3 ms outside it. The multisecond gap belongs to the browser's processing of a submitted frame, not to the game's JavaScript polling its fence for seconds.

This is a local diagnostic of the [visible guest symptom](https://github.com/BrandonChurch93/VR-Poker/blob/96ba9e0c20ad299d4a97f5ccd9048393d3ac6424/tests/B16425/guest.md), not a public visit, timing to ante or a test of a night. [B15640](https://github.com/BrandonChurch93/VR-Poker/blob/3459bdb0554bdaf5a79ad469ad99f9e076cfe7de/tests/B15640/evidence/README.md) had already compared different hosts. This pair isolates backing size much more closely on one machine.

## Matched local observations

Both traces: Chrome 156.0.8078.48, normal sandbox settings, local same-origin 936×472 iframe, scale 1, live rough, seed 1987, Sit down once, then physical-code Backquote for the turn panel. All 18 recorded game callbacks in each window had a visible focused document and 555×312 CSS canvas. No other player controls, state access, emulation, acceleration overrides, forced synchronization or clock changes. Each window ended at 16 draws, not at a poker outcome. The panel key arrived 29.56 and 12.51 s after Sit respectively, so this is not a matched-tick replay. Local ports, cache warmth, browser scheduling and run order can differ.

| Measurement | [1280×720](trace-1280.json) | [640×360 diagnostic only](trace-640.json) |
|---|---:|---:|
| First recorded entry to end, Dec 21 2026 MT | 07:11:56.718–07:12:50.199 | 07:14:07.367–07:14:28.904 |
| Independent rAF stamp gap, median of 17 | 3,533.2 ms | 1,333.3 ms |
| Draw entry to next draw entry, median of 15 | 3,540.8 ms | 1,354.3 ms |
| Whole callback with draw, median of 16 | 15.60 ms | 13.85 ms |
| Within it: deleteSync entry to fenceSync entry, median | 9.35 ms | 8.25 ms |
| Within it: first draw API entry to last draw API return, median | 2.25 ms | 2.25 ms |
| Draw callback exit to next game entry, median of 15 | 3,517.5 ms | 1,317.8 ms |
| Held callback durations | 8.0 / 8.7 ms | 16.6 / 10.0 ms |
| Held exit to next game entry | 7.3 / 1.6 ms | 7.5 / 1.5 ms |
| Fence ready / held; worst status call | 16 / 2; 0.1 ms | 16 / 2; 0.5 ms |
| GL submissions / TRIANGLES primitives per drawn callback | 85 / 179,154 | 85 / 179,154 |
| CPU sample span, wall seconds | 53.460 | 21.513 |
| Chrome GPU process, CPU seconds | 198.28 | 75.95 |
| Two continuous renderer processes combined, CPU seconds | 4.42 | 2.12 |

Callback measurements are synchronous wall times, not thread CPU or GPU timers. [The live loop](../../src/capture/api.ts#L688-L784) follows elapsed time before polling, deletes a ready fence before draw, then arms and flushes the next one. The delete-to-fence bracket approximates draw work, not an exact internal timer. The two held rows in each trace still issued nine Web Audio parameter updates apiece; only 0.6 and 0.3 ms elapsed from poll entry to callback exit. Across each trace the wrapped Web Audio methods recorded 169 setValueAtTime calls, one buffer source creation and one start; no decodeAudioData invocation was observed in the window. Not a measure of background decoding, mixing or audibility.

At 1280, all 15 drawn callbacks with a following interval matched a browser long task starting within 1 ms of callback entry and lasting 3,482–3,718 ms. At 640, 14 matched (1,260–2,176 ms); the observer closed before all reports arrived. Even MessageChannel tasks posted at draw exit were delayed. A long task here includes work outside the timed JS callback. It is not 3.5 seconds of JS. At full size, 53,138.1 of 53,467.1 ms between first and last entry fell between draw exit and the next callback.

The WebGL debug string says Intel UHD 630 / D3D11, but this Linux browser's GPU process had **--use-gl=angle --use-angle=swiftshader-webgl**. Those are observed launch flags, not flags set by the observer. GPU-process CPU consumption averaged 3.71 cores at 1280 and 3.53 at 640. CPU samples include all threads in those browser processes and unrelated work, not exclusively this page. No claim of a physical Intel GPU or a measured hardware GPU time.

## Interpretation and next action

The evidence points to software WebGL rendering and browser backpressure. Quartering pixels with unchanged submissions cut the median draw interval by 62% (2.61× faster). It still took 1.35 seconds per draw. The [single-pass rough path](../../src/core/sampler.ts#L291-L325) uses a multisampled target and a [full-screen grade](../../src/core/sampler.ts#L372-L385). UNKNOWN how the cost splits among rasterization, shading, resolve, copying and presentation. The [four-tick live cap](../../src/core/tick.ts#L43-L56) drops excess elapsed time, explaining slow game progress; it does not cause browser callback gaps.

Keep shipping quality, fences, sound and tick rules intact. Use a verified hardware-accelerated WebGL desktop for real-time play. For software-host work, first profile the rough scene pass, multisample resolve and final composite separately at unchanged quality; avoid redundant full-size transfers if the profile confirms them. Shrinking the backing alone is not a fix. Neither run says how a headset performs or proves which backend the earlier guest used.

[1280 backing after-frame](seat-1280.jpg) and [640 backing after-frame](seat-640.jpg) are direct 936×472 JPEG viewport crops at (12,56) after each trace ended, not pixels from a named callback. The first full-size capture exceeded a transfer argument limit and was recaptured in the same seated session after measurement. No screenshot during a measured window.

## Audit

Local observation only. Start 1, setup/history 07:09–07:10:16 MT, estimate/ceiling 360/720 s. One explicit bulk blob fetch failed; Git archive of the pinned detached tree succeeded. Starts 2 and 3, estimate/ceiling 135/270 s each, server start to browser departure 07:11:00–07:13:21 and 07:13:32–07:14:35. Single renderer at a time. GNU timeout bounded the local servers and the containing page had a 235 s exit guard; servers were stopped after use. No hard overrun. At least 17,018,748,928 free bytes at launch checks, 5 GiB reserve plus 5 GiB projected work required.

Clean b05ea3a0a651027557329e3254484068d68bddc0, tree 018d36113aa03717be992810f018bb3d658f8ad5, parent 73c70c6ebcc2dae692231c3ae5e8ab1a2860ba16. Sparse checkout without original references. Detached copy under out/work, VRPOKER_REFERENCE_COPY set for verification, build and commit. Reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 SHA-256 checks plus stock copy verification. npm ci and npm ls --depth=0, package/lock blobs 841b22884a039c2b6c726156057367c02434f6a5 / 311fe9aedbe1735f976057892739a223459a5644 unchanged. VRP_SKIP_LOBBY_STILL=1 npm run build:play omitted the pre-seat still to avoid a separate renderer. Not a production build or release proof. Same files both runs; built Tripo rough heads match the pinned public assets. Stock supported [w and h parameters](../../src/core/address.ts#L177-L178) only, beside seed.

Observer installed in the ready lobby, before Sit. It wrapped future window rAF registrations and existing draw, fence and selected audio calls, forwarding native arguments and results. An independent native rAF supplied pulse pairs [browser stamp, entry]. The Backquote event armed recording. No replacement of engine methods. Row times are iframe-relative ms, rounded to 0.1 ms; rows are callbacks with GL draws or status checks, other lists remaining wrapped callbacks. Status and fence tuples are [entry, elapsed, status or truthiness of return]; false for a void return does not indicate failure. task is receipt of the asynchronous marker if received before close. long lists [start, duration] as delivered, including trailing pre-window reports; match by start. Audio groups are [first entry, zero-based row or −1, method, count, summed synchronous ms]. CPU samples are local beacon arrivals [row, epoch ms, [[process id, role, user + system ticks]]]; Linux CLK_TCK=100. Use last minus first counters for continuing IDs. Instrumentation and beacon handling add overhead.

SHA-256:

```text
9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json
80d6a9dcc3a02dd4ca21e38acac9a5962b1802f52d030c37da39b1c48d37a581  assets/index-NzPA_xzo.js
337d2f36003012581761d3acaaa86e2603a1fe46c3eab90537f5f8bc62fa2ad9  local observe.js
768ae31ce638db967e7d0a47a5b582aa8feaf1ad158cf6dd4ebc30de4f9a4670  trace-1280.json
f8d66fa101b1e610ecbc215a3529baca1c9133e1f605be6299d4a3881a7f2ff3  trace-640.json
a2995023726f5e9cd9bced9c5f7631c7480fe93b0c7973334acfafd2c8931716  seat-1280.jpg
378f9c00cbea27da7c0a09a30a8c502ba1f2efb046a2a77679aad0405a19b1eb  seat-640.jpg
```
