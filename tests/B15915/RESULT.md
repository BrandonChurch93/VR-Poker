# B15915 · K full-pool player comparison

**Mixed result, exit 1.** All 72 final stereo peak verdicts pass, but both synthetic line challenges miss 10 dB on both policies and codecs. No purchase-reach row emerged. Two simultaneous physical wall hits expose an existing placement mismatch. Private diagnostic only, not release approval.

## Scope and reproduction

Observer 84a1897be484cc02eabcd9aba27722587d0635df changes only tests/B15915 from K d8a0d5513b025d26397e7275f453e69c736a6820. Use a fresh clean checkout of that observer commit, not this receipt commit (exclusive output), with local Git audio blobs, the project's installed esbuild and playwright-core and pinned Chromium already present. From the root with at least 5 GiB free, the authorized command was `timeout -s KILL 120s node tests/B15915/run.mjs`. Do not retry without clearance.

UTC 2026-12-21: preparation 07:51:41–07:53:43 (122 s, cap 360). New effort #1 only 07:53:47–07:54:01 (14.543 s wall; 13.986 s inside; estimate 60, kill 120, no overruns). Chromium 159.0.8154.6, one launch, serial renders 2796/2671/2753/2666 ms, at least 16,790,622,208 bytes available. No installs, gameplay, GPU dependency, external requests, media exports or paid services. Credits 0/0.

[Schedule](schedule.mjs) uses independent seeded shop worlds and the complete K ranks, not a restricted list. Existing tape-contact/keys wrist construction; shop purchase and delivery, layAt on felt; measured tips and uses. Right grip and pinch for camera. Two separated free balls or a single control stepped through table physics then shop, not a claim that a player reproduced the throws. No Poses or events are read from an external playthrough. Only the selected one-shots from those worlds, rebased preserving tick differences, enter one growing player log. The legacy control changes only sound take to 0 and gain to 1 on the same K rows; it does not run another product build.

[Runner](run.mjs) restricts bytes to local Git blobs. [Observer](observe.mjs) demands all 25 pieces per codec, not all played, using production createLoader, Opus normally or MP3 by withholding the Opus probe. Each context uses createPlayer with 48 kHz, 48.8 s, 60 Hz sync, native HRTF, authentic room and worklet limiter plus page curve. Master set like src/sound/testing/offline.ts:328–335. Retain one warm HRTF panner, no warmup audio. Ten observed channels: final stereo, master before limiter, room return, voice bus and observer-only mono-feed replica of voice room using the same impulse. No replica feeds the mix.

[Numbers](numbers.json): files and SHA-256; plan.windows with actual rows, seeds, tips or contacts and rebased events; plan.gaps; results in Opus-control, Opus-K, MP3-control, MP3-K order. Each records stats, loaded filenames, nodes and window metrics (tp in dBTP per mixer.mjs; peak and RMS linear; first above 1e-8 and top frames relative to window; delta = final minus same-codec control). 55/55 native starts per context; observed buffer identity, zero offsets, gain within 1e-5, position rounded to float32, inverse HRTF, rate 1. Frame errors 0 to +64 vs expected including forced wait. Room and both final ears nonzero, tails quiet. No dropped, unknown, counted-late or unseen frames. This is an offline placement snapshot with fixed head [0,1.2,0.9], not tracking, listening or headset proof.

## Results

Paired values Opus / MP3, dBTP, worst within each set of windows. “Pre” means before limiting, not final amplitude. No sample or true-peak verdict failures using page limits −1 dB, sample tolerance 0.00001 dB. The player's guard counter observes the master (src/sound/player.ts:425–457); these counts are **not** evidence the final curve clipped. Control → K holds: 14 → 8 Opus and 12 → 6 MP3, including artificial challenges, zero unseen seconds, limiter on throughout.

| Scheduled subset | Control pre | K pre | K final |
|---|---:|---:|---:|
| Six same-tick Stop + Eject pairs | −1.425 / −2.104 | −2.192 / −2.603 | −2.192 / −2.603 |
| Stop, clear, Stop (+2 ticks) | −7.328 / −7.003 | −3.387 / −2.967 | −3.387 / −2.967 |
| Forced availability on second Stop | −1.425 / −2.104 | −4.535 / −4.602 | −4.535 / −4.602 |
| Four shot/print combinations with charge | +0.204 / −0.043 | +0.204 / −0.043 | −1.261 / −1.285 |
| Felt pair and rebounces | +2.243 / +1.882 | −2.881 / −3.218 | −2.881 / −3.218 |
| Floor sequence | −6.454 / −7.070 | −4.103 / −4.539 | −4.103 / −4.539 |
| Wall pair then floor pair | +4.203 / +4.004 | −1.811 / −2.107 | −1.811 / −2.107 |
| Synthetic speech + camera | +1.555 / +0.821 | +1.555 / +0.821 | −1.122 / −1.256 |

- Both fingertips placed on distinct keys at tick 600, deck [−.13,.889,.27]. Unity pairs 01,23,21,02,03,13, zero-based, no holds. Clear and reenter gave 21 at ticks 600 and 602. With the first file deliberately reported waiting for two ticks, waiting count 1,1,0; fresh 1 then pending 2 both start frame 548864 at offset zero. Controlled availability, not a real decoder outage; not a test of expiry beyond the grace period.
- Right camera [.37,1,.47], unity shot/print 00,01,10,11 with charge 0 on tick 601. Every isolated camera window registered one pre-limit hold, including control. No claim of sufficient unguarded headroom.
- Felt: ±.12 x, 2.4525 m/s, first pair 01 unity then decreasing gain. The floor fixture struck a crate first on one side; not simultaneous (26,38,65). Real co-timed floor pair instead at tick 31 after wall bounces (takes 3,2). Wall tick 15, 4.476 m/s, 01 unity: two objects at x = −.14 and +.14, **both emitted and played at −.14**. The single +.14 control stayed right. Unlike ball.table and ball.floor, ball.wall is omitted from noiseThing (src/shop/engine.ts:984–989,2053–2058); first-of-kind lookup at 2334–2338. Not a K-only regression. Proposed separate identity fix and two-ball assertion, not an alternate restriction.
- C14.07 was **inserted**, not witnessed, at +24 ticks, stand-in Vince mouth. K-weighted stereo energy of dry voice plus replica wet against pre-master-tap remainder across 89,760 decoded frames: legacy and K00 7.527 / 7.494 dB; K11 8.054 / 8.028. Every challenge fails the 10 dB diagnostic; no incremental regression shown. Not an audibility test or proof of a reachable overlap.
- Shop-only camera order stepped 400 ticks, no reach or slide rows; no invented replacement. No conclusion about shop.under playback or Sal arm timing. Next, use an independently witnessed paid serve with step-by-step body state and an actually scheduled voice overlap; compare at the same positions before considering mix changes. No second start authorized.
