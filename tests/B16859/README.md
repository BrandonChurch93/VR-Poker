# B16859 · Cassette load on the joined game

The transport asks for the cassette on the right key. There is no approved recording to start. The gap is the load effect alone, not a silent boombox or a missing button press. No source, ship list, register, ledger, threshold, or runtime file was changed.

## Measured on 9ffb52bc7e4709700c66e5db3bb9bac4b0b6320e

Offline, Dec 21, 2026, 11:17–11:18 AM MT. Setup and record inspection under one minute (estimate 6 min; stop 12 min). Offline source checks and three test files under one minute (estimate 2 min; stop 4 min). No generation, render, real playback or service calls for audio. From a checkout with project dependencies, detached reference setup, ffmpeg and ffprobe:

```sh
node tests/B16859/cassette.mjs
node_modules/.bin/vitest run tests/shop.tapedoor.test.ts tests/sound.tapekeys.test.ts tests/livesound.held.test.ts --maxWorkers=1
```

The first command is an audit of these historical sources, not a standing requirement to keep them missing. The second passed 16 tests in three files. The engine fingertip test logged:

| Tick | Press | Load requests |
|---:|---|---:|
| 1020 | Play | 0 |
| 1352 | Stop | 0 |
| 1684 | Play | 0 |
| 2016 | Eject | 0 |
| 2348 | Play with door open | 1 |

At 2348 the tape and hiss restart and the radio stops. The two effects on that tick, isolated under FakeAudio, start one source for tape.buttons; tape.load is absent and counted once as unknown. This is a log and routing measurement, not listening. See src/shop/items.ts:451–493, public/audio/manifest.json (notShipped), parts/PARTS.json (sound.tape.load, stand-in, no files) and audio/LEDGER.csv:324,337.

## Why neither recording qualifies

Both source WAVs decode, 48 kHz stereo, 3 s each. Both pass the basic duration, clipping and silence checks. The recorded December 2 results and the current test differ because tools/lib/audiochecks.mjs now discounts short, quiet fragments under B3641. The current 0.75 s limit is unchanged. Neither file has a configured exemption in pipeline/sound/one-silence.json.

| Take | Historical gap | Current counted parts and gap | SHA-256 |
|---|---:|---|---|
| Original | 1.19 s | 2 parts, 2 slivers excluded. 0.40 to 1.73 = 1.33 s | 1ac8e516168fc74b6838fb074a1c363dfbb67ffa96f81eb79826fab30731b0cb |
| Remake | 1.75 s | 5 parts, 1 sliver excluded. 0.45 to 2.20 = 1.75 s | b0fca33d3282099f38d9eb9fc175cd29a6c98a1ea508d9890775efce99423981 |

- Original: eligible by length for a row-specific 1.35 s maximum only with the required blind identification. All three archived descriptions in audio/records/tape.load.md missed the named sequence (turn signal, fast forwarding, zipper). The kit does not permit asking indefinitely until one agrees.
- Remake: 1.75 s exceeds even the 1.5 s ceiling. Neither take has a removable stray tail. Counting sound bursts does not identify their contents.
- Kit addendum 008 §3.2 and M44 in pipeline/sound/lib/pieces.mjs protect all three sounds: open, drop in, shut. Internal cuts, joining fragments of rejected takes or keeping just the loudest burst are not authorized. The rocket-specific third-cut ruling does not cover this row. The existing key clunk and hiss are already scheduled, not door recordings.

## Untried remedy

The distinct-source plan in pipeline/sound/lib/parts.mjs:18–36,93–105 is explicitly closed (M50_OPEN false). It requires specific authorization for the three separate one-second parts T1 door opens, T2 cassette drops in and T3 door shuts. See kit/addenda/012-his-answer-at-review-stop-2.md:62 and kit/notes/mgr/M79-M81.txt:13. No third whole take is open (B4155, pipeline/sound/HANDOVER.md:56 and audio/records/MISSING-TAKES.md:14). The buying path is not built (pipeline/sound/HANDOVER.md:672,816).

If authorized, check each part, then join only accepted sources with 0.15–0.45 s gaps, T3 loudest, others within 3 dB, total at most 3 s. Verify against the row and the shipped formats. Use the higher true-peak measure; report the gain and submit before shipping if attenuated by more than 3 dB (kit/notes/mgr/M106.txt:13). No such sources exist in this checkout. Nothing was bought or prepared for shipping.

## Budget is not permission for the distinct plan

- config/showcase.json:305–311 already records the Dec 21 approval of 26,400 total, 993 above the 25,407 charged through row 842. paidCallsOpen is false. Only the designated workspace may open for one planned call at a time, reconcile and save its receipt, and preserve lower stops. See kit/12-SOUND.md:43–45,53–65. Both previous cassette calls were rejected, 66 credits not kept.
- Third and final start: read-only `node pipeline/sound/parts.mjs plan`, under 1 s (estimate 30 s, stop 60 s). Rate 11.050 credits/s displayed from the ledger; each call rounds up separately (pipeline/sound/lib/ledger.mjs:128–139 and lib/plan.mjs:113). Cassette only: 12 + 12 + 12 = 36 planned, versus 34 planned whole, not the historic 33 charged. At that planning rate, one failed-check remake per part could bring the total to 72. These are not receipts or permission.
- Kit addendum 007 lines 38, 43–48 and 58–64 limit the separate-event route for perf and named third purchases, with a logged minimum-duration exception. The 500-credit third-buy pool does not include tape.load, a one row. Do not assume the 2-credit difference is exempt or alter lengths to force a fit. The needed ruling is an explicit opening of M50 for the cassette, including its per-part costs and remake limit, not a larger general cap.
