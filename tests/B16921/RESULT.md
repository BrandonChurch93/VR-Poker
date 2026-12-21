# B16921 — normal desktop table reached; grip question unresolved

Dec 21, 2026 MT. Player [B16908](https://github.com/BrandonChurch93/VR-Poker/commit/36d0cbae36edd8fb28d4f4864fea8d74443884a8), tree 5f8d83b8bfca0389e0866a49f08fe4902bc34e2f. Used the unchanged [B16911 player](https://github.com/BrandonChurch93/VR-Poker/tree/14e0a930987e8a2752180429e8954176e4021fba/tests/B16911) on localhost, 131 files, 143,995,168 bytes. Site SHA-256 before and after: 0d3419ed9e1128468e5e430a2b52de3629edd22f10aeaf93518fd55ead170d96. External rollback matched with diff -qr. No game changes or package publication.

The seated run did not reach the first ante prompt, the prerequisite for this test's shopping path. No conclusion about tonic contact, duplicate use, grip, retreat, release, ante, later reactions or device playback. The script contains the intended later input checks, not evidence they ran. No identified gameplay defect. Opening dialogue did reach Web Audio.

## Starts

- Setup 11:58–11:59, under 65 s (estimate 300 s / cap 600 s). Checked branch, browser version 159.0.8154.6, package digest, layout imports and free space. No render.
- Run 1 11:59:19–12:01:22, 122.323 s (350 / 700 s), exit 1. Width 768 triggered the 820 px narrow-page notice, so the hidden Sit down button timed out at 120 s. No game input. See run1.txt. The runner was then adjusted for desktop width and state-aware shopping; shopping was not reached in either attempt.
- Run 2 12:01:33–12:06:35, 301.812 s (350 / 700 s), intentionally stopped early, exit 1. Normal mouse click on Sit down, 960×540 viewport, ?seed=877&w=768&h=432. Pinned Chromium SwiftShader with the frame limiter. No simulated changes to time, inputs, pose, money or events. Command: timeout -s KILL 700 node --import tsx tests/B16921/check.mjs /tmp/B16911/site /tmp/B16921/run2. Run 1 used the run1 directory.

The Node runner was observed during its existing wait through local diagnostic logpoints. The first checkpoint could not resolve the file-name lookup variable. observe.cjs records the subsequent read-only checkpoint operation; JSON was matched to filenames outside the page afterward. No second page or restart. run2.txt retains the resulting exception and the close errors after manual termination; it excludes transient debugger address banners, repeated tick polls and payloads extracted in observed.json. The latter lists sampled state, dialogue events and matching native starts, not every ambient node.

At 12:06:33, tick 959 still had Sal starting the hand. Whole-run pace about 3.18 ticks per wall second, versus nominal 60. The previous same-seed first-night snapshot from [B16850](https://github.com/BrandonChurch93/VR-Poker/tree/f23e16c751273d05e8c20b341af349c2a590c599/tests/B16850) had game.waitingSince 3767 for You/ante and first ante call E1.23 at 3140. Game, talk, script lines and public audio manifest were unchanged between those commits. The first five line ticks match. The historical prompt is a projection, not a guarantee: reaching even the call would need about 686 s more and the prompt 883 s more, versus 398 s left at termination. No fourth start.

## What played in the opening

Chrome was launched muted at the device. The observer forwarded native decode, connect and start calls, matched SHA-256 of the compressed buffers to shipped Opus files, and sampled paths about 350 ms after start. All five had running contexts, zero start offsets, positive sampled gains, a panner and a route to destination. This does not measure output waveforms, listening quality, or a later line.

| File stem | Event tick | World tick at source.start | Audio clock, s |
|---|---:|---:|---:|
| E1.01 | 0 | 8 | 0.221 |
| E1.02 | 251 | 252 | 75.629 |
| E1.03 | 360 | 361 | 108.957 |
| E1.04 | 545 | 547 | 163.912 |
| E1.05 | 907 | 910 | 271.435 |

Normal-seat views: [first](first.jpg), [second](second.jpg), [reply](reply.jpg). Tick brackets 770–782, 822–833, 947–959 are sample times around screenshot calls, not asserted GPU draw ticks. JPEG quality 84 copies; originals.sha256 records the local PNGs.

## Separately gated hardware handoff

Local staging only. No GPU submission, upload, browser rerun or hardware success claim. The runner uses native page input, read-only game state for aim and native Web Audio observation. Budget suggestion for a separately authorized test: 210 s estimate / 420 s hard stop with dependencies ready, subject to actual speed. The shell sends TERM at 415 and KILL five seconds later. Allow separate approval and accounting for any provisioning. Inspect the output trace and audio; the phrase “input path passed” alone would not certify that a line was unmuted or that no transient grip occurred.

From this evidence checkout with dependencies installed, run the following staging step only. It copies the hashed player, bundles the control geometry and runner, and makes a compressed-buffer hash lookup instead of copying the public audio tree. The four support files total 626,174 bytes (staged.txt). The bundle is local, not committed. No player file is rewritten.

~~~sh
node tests/B16921/stage.mjs /tmp/B16911/site /tmp/B16921/gpu
~~~

After separate authorization, take only that folder to a private GPU host with NVIDIA graphics and Vulkan support. Supply Node 20.20.2, playwright-core 1.65.2 and its full pinned Chromium 1255 (159.0.8154.6), not a headless shell. With the working directory set to the staged folder, the installation and launcher recipe is:

~~~sh
npm install --ignore-scripts --no-audit --no-fund
node_modules/.bin/playwright-core install --with-deps chromium
bash launch.sh /absolute/path/to/new-results-directory
~~~

Store results and console logs in durable private storage, outside the site. gpu-launch.mjs requests ANGLE Vulkan, rejects software renderers and checks the game's actual canvas as well. No GPU flags are applied to the game code. Progress includes tick, time, pending prompt, stage and sampled holds. The launcher is syntax-checked only. If hardware fails to initialize, stop rather than treating software results as hardware.

The only earlier volume reference located was [the head-building script](https://github.com/BrandonChurch93/VR-Poker/blob/36d0cbae36edd8fb28d4f4864fea8d74443884a8/kit/notes/job_heads_triposg.py), SHA-256 0d2a61e5d79c0170f2032194f9ea464624e6dd43ed3c64d9d5a8d44daed1ba9b. Its vr-poker-heads-triposg volume targets /out/summary.json, per-seed meshes and views, not this packaged player. A metadata-only file read returned 404, so no remote bytes, hashes or continued storage are verified. Do not rely on it for staging.
