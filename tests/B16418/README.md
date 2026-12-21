# B16418 — controlled browser fixture, not a natural hand

**Closed without playback evidence.** Three starts, no retries left. Game files and audio are pinned to 52cfee69ec9ae9fd7a29951c972dccd6995f1fd0. Only tests/B16418 differs. The setup and two command logs are adjacent, including errors and disk receipts. Times below are MST, December 21, 2026.

- setup.txt: 06:25:18–06:25:21; initial free 15,716,925,440 bytes; 5/10 min estimate/limit. Pinned tree b07681f74ff3212266ee8bc0087b20fbc99241ff; manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. All 15 checks were on copies from Git blobs in out/b16418.
- native.txt: 06:26:42–06:26:46; initial free 14,274,752,512 bytes; 6/12 min. eabd3f1313887092621673d43748a9044e250153. The shipped Opus probe decoded. Worklet script loading failed before the debit. Exit 1.
- blob.txt: 06:27:06–06:27:12; initial free 13,723,897,856 bytes; 5/10 min. 3085939fdc43b740e6475b36aefbd091c9442687. Only changed worklet transport to an inline Blob URL and printed its hash. Exit 1.

Both browser commands were `node tests/B16418/run.mjs` from the repository root, bounded externally at 720 and 600 seconds respectively. Installed Playwright Core, headless Chromium 159.0.8154.6 and esbuild, no server. No prior test suite was invoked.

## What the last run reached

The test authenticated both shipped Opus pieces against the pinned Git objects and checked SHA-256 at the native decoder input against the buffers held by the production loader. The probe and meter loaded. The trusted click and running-context guard passed. This is a warm, controlled fixture: B16408-style zero initial men's game stacks, removal of Donnie's opening pile, suppression of his idle business and one isolated Game.advance for the debit, seed 16418. No artificial jacket row or payment was injected.

The real advance emitted Donnie's $200 refill and $10 ante at tick 58. The accounting and reservation checks passed, including 20 unique stack IDs, one reserved pot stack and 19 remaining. The sound log held one money.jacket row at tick 81, seat:Donnie [0.39999999999999997, 0.74, 0], take 0, rate 1, gain 0.381336. This is the **recorded seat**, not a playback coordinate. The log key atDraw means the engine reached tick 88, not that audio draw ran.

## Why the test stopped

The test-only guard in fixture.js:63 incorrectly requires a grab at actionSince + 20 and an 84-tick span simultaneously. The visual step 5 begins at +20; the sound mark is at 25% of the span (src/scenes/sal/puppet/actions.ts:552 and api.ts:143). For 84 ticks that is +21, inside the same visual step. The sound uses that exact mark (src/sound/system.ts:771–782). Tick 81 is consistent with an entry at 60; the actual entry and cut flags were not separately logged. The conjunction cannot succeed for a normal 84-tick mark. The failing check is preserved.

The failure happened **before** the first sound draw. Native jacket start count, source and stereo energy, onset, panner position, independent GLB palm and seat contrast are all unmeasured. This is not evidence of silent playback or a product defect. No handset, headset, hardware speaker output, real-time play, mixer or rendered image was tested.
