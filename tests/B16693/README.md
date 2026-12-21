# B16693 — clipper motor during paired use

Baseline 72d0fc15b981ba85653d37f4e0899ed3d921246f. No red, no product edit. Scoped strict TypeScript and both tests passed. No third start.

Kit 12 lines 93–98 places each sound at its source and uses logged events for capture. Kit 13 lines 80 and 109 distinguishes buzzing from hair removal. Live player.ts:1666–70 uses motorPlace only for the current keyed voice. Offline tools/mix.mjs:428–492 and 649 already use that helper with the motor's original absolute start and current shop UID. A replacement motor can take over without a second play. STOP freezes at the last active snapshot.

Earlier B16298 tested one moving pair in shipped PCM, ownership transfer in world slices and a live instrumented panner. B16483 measured paired cutting PCM. Here both tests isolate the shipped clip.buzz loop in memory, dry with a fixed listener. These are channel and position measurements, not headset, live playback or listening results. Listening UNKNOWN.

- motor.test.ts: production night.later engine, real list, emulated controllers adapted from B16571/B16680. Taps bought two pairs at 30 in-game dollars each. Grips, toggles, movement, tracking loss and release are controller samples, not injected shop or audio rows. Independent motor snapshots and tool positions were retained. The tick-2252 play followed bought.1, bought.2 after the simultaneous switch, then bought.1 after right-controller loss. It stopped at 2347. Restart at 2358 ended at 2413 after release. Maximum position error including the fade: 0 m on both plays. Normalized R-minus-L shares at sampled ticks: −0.718, +0.907, +0.907, −0.718, +0.468, +0.468, −0.655. Removing shop snapshots as a negative control held each play at onset.
- shaving.test.ts: separate B16483 fixture with imposed heads and grips, production purchases, hands and shop logic. Both cut and motor had one PLAY/STOP pair. The motor followed the survivor, −0.564 to +0.493, not the cutting seat. This is not an arm-reach test.

Setup: 16,094,662,656 bytes free, 512 MiB projected, 60/120 s estimate/hard limit, 2.612 s elapsed. Baseline: 16,067,665,920 bytes free, 768 MiB projected, 90/180 s, 14.529 s elapsed. Raw output and full hashes in baseline.log. No paid calls or production renders.
