# B16461 — G/H voice files, owner routing and first draw

MEASURED: All 100 spoken G/H IDs reached a started source through the correct owner's HRTF panner on both codec paths when ready. Every decoded duration matched its manifest value to the sample. Stock TypeScript passed and Vitest passed 201/201 (one inventory check plus 200 file cases). This measures scheduling and graph connectivity with an instrumented device, not audibility or the selection of a line by gameplay.

Development input: lead/join-b16452 at b05ea3a0a651027557329e3254484068d68bddc0, tree 018d36113aa03717be992810f018bb3d658f8ad5, parent 73c70c6ebcc2dae692231c3ae5e8ab1a2860ba16. No product or existing test edits. See [per-file results](voices.csv) for IDs, owners, mouth coordinates, samples, timing bounds, offsets, guards and encoded SHA-256. The logs include the individual test outcomes.

## Inventory and duration

| Owner | G | H | Opus | MP3 | Routed starts across both |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sal | 34 | 9 | 43 | 43 | 258 |
| Donnie | 25 | 9 | 34 | 34 | 204 |
| Vince | 16 | 7 | 23 | 23 | 138 |
| Total | 75 | 25 | 100 | 100 | 600 |

The G/H rows in script/lines.json and public/audio/manifest.json had the same 102 IDs. G5.r01 (Sal) and G5.r02 (Vince) are cues with no spoken text or timed words; they were checked as exclusions, not tested as voice starts. For every spoken row the codec sidecar matched the script ID, speaker and kind. All 799 word intervals per set matched the sidecars and survived the production caption timing reader, in order and within duration. No claim about phonetic alignment or the recorded voice's identity follows from metadata.

Each set decoded to 15,391,200 mono samples at 48,000 Hz, or 320.65 seconds. Measured maximum absolute drift against the listed duration was zero samples (test tolerance one native sample). FFprobe 8.0.1 read each seekable file and summed decoded audio frames' nb_samples, not nominal packet duration. That lets the decoder apply Opus pre-skip and MP3 delay/end-discard metadata; no constant was subtracted. The reported stream duration exceeded the decoded span by 6.5 ms for each Opus file. For MP3 the stream duration reported by this FFprobe already matched the decoded span; that is not a claim of no encoder padding.

## What played and what did not

The new test starts at the Talk-to-sound boundary with one scripted SpokenLine per fresh log. It uses the production sound system to write the event, not a hand-edited sound row. The local transport serves the two shipped probes and a manifest restricted to the spoken G/H items. The production loader selects Opus first; only the fallback fixture refuses the Opus probe so the loader selects MP3. The instrument identifies the fetched bytes by SHA-256 and supplies a FakeBuffer sized by decoding that file. No samples are played or mixed.

For each loaded file, the test checks the selected buffer, one start even on duplicate sync, rate one, immediate audio-clock start, the owner's line key, the corresponding seated mouth from soundPlaces, and a path from the source through a single HRTF panner to the device destination. No drawn head is supplied. The mouth is the configured rest position, not an animated pose.

| First draw, independently for each file | Starts | Offset |
| --- | ---: | --- |
| On time | 200 | 0 |
| 15 ticks late | 200 | 0 |
| 16 ticks late | 200 | 16/60 s |
| Past decoded end | 0 | No source; late count rose once |
| Talk marked notLoaded at start | 0 | No source despite preloaded file |

One completed tick is on time. The late count is max(0, world.tick − row.tick − 1); the player ignores elapsed time through 0.25 s inclusive. Beyond that it seeks by elapsed ticks divided by 60 for these fresh, ready, rate-one lines with no initial offset. A start at or beyond the buffer end is rejected. A notLoaded Talk row is silent even if the buffer is available at draw. These are not held-decode, resume, interruption, pack, network or trigger tests. Neither the 125-event latency checks nor nights, purchase actions or nonline gag scans ran.

## Receipt

Dec 21, 2026, America/Boise. Raw logs UTC. Two starts, no failures or overruns. No third start. Reused the installed pinned packages (lock blob 311fe9aedbe1735f976057892739a223459a5644) and verified independent reference copy from the sparse clone. The stock reference check passed. The preflight included reviewing existing gagids, held-line and menu response coverage; none by itself established per-file routing and decoded duration across both sets.

- Setup and coverage review 07:20:07–07:21:15. Estimate 180 s, ceiling 360 s; setup command guard 320 s. Free 17,274,519,552 bytes.
- Typecheck and new test 07:21:15–07:21:42. Estimate 240 s, ceiling 480 s; outer guard 470 s. Free 17,274,523,648 and 17,274,531,840 bytes before the commands, respectively. All checks required 5 GiB plus 2 GiB projected use. TypeScript took 10.202 s; Vitest 14.49 s.

    npm run typecheck
    npm test -- tests/B16461/voices.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose

The test invokes FFprobe with -show_frames and -show_streams; it needs FFprobe on PATH. SHA-256 of the files (logs after gzip decompression):

    524b1fb25a6d3c9caa68badca9b085aca2fe640c133c401b1d9f4337c7d41234  61setup.log
    56a943121455b0e260976e00bee8ec44b09338ce22adbc17ed771bf77590aa86  61voices.log
    17d555063466ea28d65d692d8f013d2a8cb632379d5aa64d6ec2aa3074c4c7c7  voices.test.ts
    c1c8a7f8e13a97e50cb14d21b0af197bc7ec8f69cdfe96d2d452ee3c55b4413b  voices.csv
