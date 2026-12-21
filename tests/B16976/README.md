# B16976 — Donnie F1.42, private comparison only

One real hit completed the measured burst in both codec paths, **not** the whole file. No hearing, visual signoff, approval, production activation or change to the shipped manifest. Stock fec3d08d rejects this truthful levelled bake and has no grant. This is a diagnostic using B16942, not evidence of stock playback.

## Reproduce

From the repository root with Node 20.20.2, installed project dependencies, ffmpeg on PATH and the checked detached reference copy under out/work/keycheck:

    VRPOKER_REFERENCE_COPY="$PWD/out/work/keycheck" NO_COLOR=1 timeout -k 4 116 node tests/B16976/run.mjs

Requires these Git objects locally; automatic object fetching is disabled. The runner checks tracked inputs against fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3, pins the B16965 ticket at 45aeafdd33112fb2f8f367eb368f12c2535537df and reads B16933 packet, fixture, store, PCM verifier and B16829 inventory from 8e9c338827acdd516d1521b6add11df9f8ead89a. Imports and fixture paths are relocated into disposable test space. The private catalog/index exist only in temporary storage. No provider, new take, encoding or render. Compare the five IMPACT records to trace.ndjson; decoded floating point may vary by ffmpeg build. Final focused Vitest run: 1 test passed, 8.18 s; setup and two bounded diagnostics exhausted three starts.

## Evidence and limits

- The raw alias stays bound to take1. The byte verifier checks the exact −0.4 dB gain-only WAV, independently regenerates timing and face fields from the raw cut in scratch, and checks both packaged sidecars and the unchanged 39-frame pulse. Full hashes are in the first trace row. The pulse itself was not rebaked.
- The actual levelled reference and both files decode to 30,720 mono frames at 48 kHz. Over [2400,15360), the levelled reference measures −13.86 dBFS RMS; Opus −13.86 (correlation 0.9916), MP3 −14.24 (0.9880). These are source measurements, not a mixed output.
- The test uses the real list, night.later seed 1987, scripted left hand taking dice.0 at tick 30 and tossing toward Donnie at 230. The engine reports impact and startle at 296. Both player paths start on draw 297 at offset zero, rate one. Smooth and stepped jaw additions above the canonical face span draw ages 9–17 and 7–18 respectively. C7.09 at draw 331 interrupts after 27,200 frames plus 240 ramp frames. The last 3,280 frames do not play.
- A separate real drop from that same hand lands on felt at 232 without a hit or start. A duplicate sync starts only once. Skipping the onset, removing the hit, changing target, stale startle, already-starting speech, reserved speech, cold readiness and a PCM-named instead of raw-named file all produce zero starts per codec. Injecting speech one draw later stops at 1,040 frames, before the measured burst. Those controlled observations are isolated reader/player inputs, not additional natural nights.
- The isolated test supplies one private visual alias, a packed-file adapter and one explicit candidate to the table-scope burst reader. The real player receives decoded samples via FakeAudio; other assets are duration-only. Reachability and scheduled stops do not prove device output, mix audibility, browser decoding or perceived sync. No private gesture entered the world sound log.
