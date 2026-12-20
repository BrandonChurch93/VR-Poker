# B14950 — room-space stereo inputs

Base `c7b76b5f02d38d0390f1b47365a909325e90fa76`. Clean proof commit `ac7df6fc6f93e199eefe6d004325f8bb4f3a74ae`, tree `6a631edb74448ba3fcda394fce997cf12aa74f3a`. Synthetic geometry, callback and adapter checks only. No browser, pictures, physical headset, saved tracking or claim of observed cash recovery. No TABLE edits. This is not a replay of the earlier controller visit.

## What reaches a tick

The seat is applied once through the offset reference space. Three's installed WebXRManager reads the viewer pose in that space before its callback, copying each eye's transform and projection into its XR cameras. The game's camera has no parent transform. The session samples that same frame and reference space. The placing/recentering callback cannot supply a pair: the renderer had already read the old space. No camera or graphics type enters core geometry.

The input carries inward unit room planes, in metres, for left and right separately. The outer bound deliberately ignores near and far. A sphere needs strict clearance from at least one side in **each** eye at both times, not merely absence from a common central cone. Only ordinary WebGL asymmetric perspective with a complete labelled pair is supported; other shapes yield no evidence. The existing caption field can outlive a missed pose, but stereo exclusion cannot.

In `src/capture/api.ts` only a returned XR draw with positive render calls in live play acknowledges the previous sample. This means submission, not a compositor or visibility measurement. Zero-step draws count. Every catch-up step gets its own tick, current raw head and same prior submitted view. Lost/invalid poses, resets, session changes, missing callbacks, inactive presentation and interrupted history cannot certify a pair. A fresh valid draw must establish history. A raw `readHeadsetFrame` plus `headsetSource` without a draw yields `stereoView: null`. Desktop and ordinary scripts omit the field; active XR masks a script override. Baked world replay needs no projection reconstruction.

## Clean checks

The external approved copy passed all 15 hashes and 14 config keys. Free space exceeded 5 GiB. Each command below exited 0 on its first execution with `VRPOKER_REFERENCE_COPY` set. No test changes outside the new folder, filtering of cases inside a selected file, timing changes or waivers.

- `npm run typecheck` — TypeScript clean.
- `node_modules/.bin/vitest run tests/stereo-view-b14950 --maxWorkers=1` — 2 files, 15/15. Independent Three homogeneous projection and inverse rigid transform at 48 room points per eye, shifted/rolled/canted views in reverse order, identity and one-eye overlap, numeric/partial failures, frame loss, movement, zero-step and catch-up, reseat, adapters, expiry and session boundaries. The renderer/session acknowledgements in these tests are synthetic.
- `node_modules/.bin/vitest run tests/capture.headset.entry.test.ts tests/capture.headset.seatagain.test.ts tests/headset.resume-read.test.ts tests/desktop-field-b14919 tests/hands.xr-handover.test.ts tests/headset.closed-on-seat.test.ts --maxWorkers=1` — 7 files, 44/44.

The three adjacent raw logs contain the original combined stdout and stderr, including runner colour sequences. They were captured outside the clean checkout at `ac7df6fc6f93e199eefe6d004325f8bb4f3a74ae` on 2026-12-20 UTC and copied byte for byte after proof, without rerunning. SHA-256 (no pose logs):

```
898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1  types-1.log
740dd05a420d28ca1dfb8ddb97e6157bf9438eb075cdbb16f862b90580f046bc  new-1.log
eeee46ee29160e94b785b03df4944fa8a164e23b13af991aefef6b729df38bc4  neighbors-1.log
```
