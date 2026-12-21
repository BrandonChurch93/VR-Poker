# B16777 — spray at the stereo output

**Diagnostic, not a green regression.** J3 recorded both codecs and failed one additional check on each: separate control slots do not cancel sample-for-sample to −80 dBFS. Peak residual before the fresh edge (full minus once) was −41.412 / −40.309 dBFS, and before confiscation (full minus held) −39.432 / −40.899. Cause unresolved. The two logged pre-stop stereo RMS windows match across these controls to 0.001 dB, but their individual samples must not be treated as interchangeable. No relaxed check or rerun.

The stop at confiscation does cut the loop. The voiced remainder at the later release is mostly the separately triggered one-shot, not a stuck loop. These are measurements of isolated spray playback, not a headset or human listening report, full-game mix, network test or a judgement of audibility.

## What the two recordings contain

Both WAVs are straight captures of the first slot (48 kHz, stereo PCM16, no normalization, no splices). Filenames name the shipped input codec. Seconds are relative to WAV start; rows are applied at the nearest 128-frame boundary.

| Time | Tick | Event |
|---:|---:|---|
| 0.200 | 461 | First sustained press: burst take index 2 |
| 0.400 | 473 | Loop plays |
| 1.051 | 512 | First away tick: stop, 50 ms source fade |
| 1.835 / 2.968 | 559 / 627 | Catch / rest |
| 3.701 / 3.733 | 671 / 673 | Return request / regrip, still pinched |
| 4.117 | 696 | Fresh press: burst take index 0 |
| 4.317 | 708 | Loop plays again |
| 4.885 | 742 | Normal release: stop, 50 ms source fade |

The joined output is exactly zero on both channels from tick 612 to just before 696, including give-back, regrip and the low edge. Without the fresh rows it remains zero through the end. Above a −100 dBFS absolute sample threshold (either channel), the first burst appears 12.27 ms after its row and the fresh one 16.81 / 15.29 ms after its row. Isolated wet loop onsets are 9.81 / 9.67 ms after each play. No sample-level timing inference finer than this replay's clock is intended.

## Measured levels

Pairs are Opus / MP3, stereo RMS dBFS before PCM conversion. Dry controls mute only the room return. The no-stop control keeps the first nozzle held at its final location instead of returning it.

| Window relative to stop | Joined | Loop alone with room | Loop alone dry | Sustained loop, no stop |
|---|---:|---:|---:|---:|
| 512 + 0–10 ms | −26.81 / −27.11 | −26.98 / −27.31 | −27.04 / −27.35 | −26.98 / −27.31 |
| 512 + 50–60 ms | −40.18 / −40.61 | −40.31 / −40.79 | −40.38 / −40.97 | −27.01 / −27.47 |
| 512 + 100–150 ms | −62.35 / −62.61 | −62.87 / −63.13 | zero | −27.77 / −27.85 |
| 512 + 550–700 ms | −121.74 / −122.02 | −122.87 / −123.14 | zero | −27.59 / −27.83 |
| 742 + 150–250 ms | −26.59 / −26.65 | −72.38 / −72.53 | zero | −27.18 / −27.36 |

The first dry loop last exceeds −100 dBFS at +59.65 / +59.83 ms, the wet loop at +476.52 / +489.40 ms. The native stop schedule itself is +50 ms for both stops. The room return explains why scheduled stop time is not output silence. At the second release the dry loop last exceeds threshold at +69.29 ms, but the dry burst does so at +475.65 ms. At +150–250 ms, burst-only RMS is −26.585 / −26.654, matching joined RMS at logged precision. The first and second burst files have different durations (0.94 and 1.23 s) and different elapsed times at release.

## Scope and evidence

Base 0af3f6419aff512098280419ce3f97e7a6f5c64b. From the root with the evidence commit 8b7d86a2cc242e61ee79d97e7b3206e2a826bdde present locally, the diagnostic command is `node tests/B16777/replay.mjs out/B16777/new` (new destination required). It checks the saved J3 trace SHA and equal normal/overflow rows, replays just the six rows from 461 onward, and reconstructs can motion between samples at the default seated listener. It does not run B16773 or B16772. Only the two spray manifest items and their original shipped bytes and probe bytes enter the loader. To select MP3 the Opus probe alone is reported missing, not a claim that Chromium cannot decode Opus.

Chromium 159.0.8154.6, one native OfflineAudioContext per codec, eight serial slots per context. Production loader, player, room, HRTF, limiter worklet and guard. J3 has 17 native starts per codec, no skipped rows, limiter on, zero unseen guard seconds and zero holds. J3.log contains each input SHA, native start/stop schedules, sample edges and window arrays [stereo RMS, left RMS, right RMS, absolute peak] in dBFS; −300 means exactly zero. J3 exits 1 for the residual check described above.

J2.log is retained for diagnosis only: J2 reused row object identities across slots, so startedLoose suppressed later one-shot controls. J3 copied every event independently and checked native start counts. The joined WAV hashes agree across J2 and J3. No player, verification or stock-test edits.
