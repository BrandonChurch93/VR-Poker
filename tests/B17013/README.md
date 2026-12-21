# B17013 — physical effects at the game boundary (partial)

The saved run is commit 3b6c5950640a66a6a506826dba4efbb4f3dd09c5 on
1413eb04abcc99233cd3e4af722b76f39bfbe6b1 (B16997, directly on
fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3). Public audio manifest SHA-256:
82f6f9575137270e0d1c84360208fa6b4160b336a1e2653987e8949b7107866f.
The follow-up fixes enumeration and scope in the test only. It is **not rerun**.

Use node tests/B17013/server.mjs from the repo root and press Run on the printed
loopback URL in Chromium. Stock night.first, live autoplay seed 2, page list
timing and silent F1.13/F1.44 faces, independent createSound instance with
loose public asset transport, native AudioContext and native decoder. No grant,
replacement asset, dummy buffer or audio export. Non-target steps accelerated;
two draw calls per step and real-time waits around targets. This is not a
real-time listening or speech-masking study.

## Recorded evidence

measured.json contains the parsed report array from the final browser page
before it stopped with FAIL Error: event count. Chrome 156; native Opus.
The no-context check (makeAudio returns null, cannot-decode, refused seat,
no player) and suspended pre-seat check had already passed. No hardware
disconnection was performed. Limiter on, zero notLoaded, and every observed
source had HRTF → destination and populated convolver → destination paths.

- Six table.fingertap starts, one at each event draw, offset zero. Input
  peak −8.75 dBFS; individual post-panner analyser peaks −24.14 to −21.26 dBFS.
- Sal F1.13 take 0 at draw tick 10901: input −31.86, post-panner −46.81 dBFS.
  The other measured draw at 9720 (−47.48 dBFS) is outside those F1.13 bouts.
  These are nonzero signals before the shared mix, not final speaker levels.
- The saved code looked up Piece.index, absent from the parsed runtime Piece,
  so repeated queries used default index 0. The five unobserved take 1/2
  events are not evidence of silence. Their peaks, the MP3 fallback and
  404 cases are unresolved. The earlier B16997 player test is separate.

## Start ledger, 2026-12-21 MST

- Setup 12:54:23–12:55:34; estimate 2 minutes, cap 4.
- Browser 12:55:50–12:56:17; estimate 3 minutes, cap 6. Test expected
  opus, not the loader's set name first. Stopped at that assertion.
- Browser 12:56:22–12:56:50; estimate 3 minutes, cap 6. Partial result above.
  Three-start limit reached. No further execution.
