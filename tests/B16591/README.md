# One live XR seat with native speech sources

The listener moved with the emulated viewer during playback of a shipped recording. **The narrower question remains unknown:** no read fell inside a checked word, and no measured draw advanced zero game ticks. This observation cannot distinguish the joined fix from an implementation that follows only the last game tick. It is not a headset, hearing, stereo output, latency or frame-rate certification.

## Observed on December 21, 2026

One trusted Sit click started live first-night play with IWER 2.9.2 (Meta Quest 3 profile), Chromium 159.0.8154.6 and software WebGL. Of 94 pumps, 93 gave seated XR listener reads spanning five poses. The first advanced one tick and the others advanced four each. The largest absolute component difference across position in metres, unit forward and unit up versus the current room-space XR viewer was 2.94e-8. This is a descriptive measurement, not a spoken-word pass.

The input to the actual browser decoder matched three shipped Opus files by SHA-256. Their returned buffers started on native source → gain → panner paths. The browser clock, not the game's tick, determines where the audio file was. Slow software draws made those clocks diverge.

| Source | Read and limitation |
| --- | --- |
| E1.01 | The initial draw outlasted the 3.99 s recording. No active read. |
| E1.02 | Frame 65 measured the running file at 29.3 ms, before the first checked word at 40 ms. |
| E1.03 | Frames 92 and 93 measured the same Donnie buffer at 29.3 and 1562.7 ms of 2890 ms. The latter falls between words ending at 783 ms and starting at 1626 ms. |

For E1.03 the commanded yaw changed from −18° to −9° and the lateral lean from −8 to −4 cm. Native gain was 1.216 and the copied first-channel 10 ms PCM windows had RMS 0.000111 and 0.0280. The native HRTF panner stayed at Donnie's drawn mouth within 1.71e-8 m per component. This shows a nonzero signal in the active decoded file, not an identified word or an audible output. No stop or disconnect intervened. The return-to-centre picture came after that buffer's nominal end.

- [Run receipt](receipt.json): build and source digests, starts, ended callback times, unchanged site, strict scoring, clicks and still hashes. The strict eligible list is empty. Null errors are unavailable measurements, not zeros.
- [Descriptive extract](observed.json): all seated viewer reads grouped by commanded pose and the three deferred reads with an active recording. Listener order is position XYZ, forward XYZ, up XYZ; quaternions are XYZW. Pose ±1 means yaw ±18°, pitch −6°, displacement ±(8, 2, 3) cm; ±0.5 is half that, and zero is neutral.

## Original stereo stills

All four are 960 × 480 pixels, from the page's own headset still interface. The receipt uses the original frame numbers. Only the filenames changed: each PNG was compared byte for byte with the capture. No display processing, crop, grade, resampling, overlay or recompression. These illustrate the view, not the timing or audibility of a word. A caption may outlast the real-time buffer.

| Frame and file | SHA-256 |
| --- | --- |
| [xr-004-neutral-stereo.png](xr-004-neutral-stereo.png) | `4bcbbe0f81a731c6eaee7e593750ffd8f2879f071d2027e867285f5148221730` |
| [xr-048-yaw-positive-18-stereo.png](xr-048-yaw-positive-18-stereo.png) | `caa8477dd2862228d63443048ca917c59b5798368733f4c150d3330fd5bf0855` |
| [xr-084-yaw-negative-18-stereo.png](xr-084-yaw-negative-18-stereo.png) | `651604025561bb4fdadfe33cfd5830e61d67b67248ea238a5ef961d720ad98f9` |
| [xr-094-return-center-stereo.png](xr-094-return-center-stereo.png) | `dc04dead485397948aaac5a953c7af5c8ee93d4b91dad2682976aff3929592df` |

## Measurement boundary

The clean base was 820c05988a2248a8526374a07d5bd0b11d5f620c, tree 6c894f20581a1d430ff4711be8cff1e93a7fba98. Stock `npm run build` includes the emulator, unlike the embedded player. The built folder was served unchanged on loopback. The test-only entry is `node tests/B16591/seat.mjs` with a fresh output path in a clean checkout of that base and the two test modules supplied separately. The session used one page and no take, step, clock override, source injection, altered gain, extra connection or application byte edits. The stock browser flags mute device output.

The page-init observer forwards native calls and records decoder identity, routing, starts, stops, parameter schedules and ended callbacks. It reads the native parameter values after the XR callback and again after yielding to the audio clock. The game supplies the latest viewer, tick head, event and mouth. The scorer derives the viewer basis independently. A strict match requires an advancing running clock, a spatial non-looping speech event matching the decoded file, unit rate, no detune, positive gain, nontrivial copied PCM, and a checked word enclosing the cursor with 15 ms guards plus observed start/read uncertainty. A separate diagnostic requires the XR viewer to differ from the tick pose on a zero-tick callback. Empty coverage remains unknown; no interpolation or late scoring changes.

The full JSONL stays outside Git (SHA-256 33f9e9af81504abb6188e992995257d8b2138e1c2714b82f49ca09c5d4e74d5e). Neither native start times nor delayed ended callbacks measure when audio reached a listener.
