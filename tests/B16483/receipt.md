# B16483 — One recorded cutting voice, two pairs

On 6faa25a8c5251ea6ae6d5fb64603c69b15dd48df the live player followed a transfer, but offline playback held the original row.at. Red test 2ce1d17c8a297153f76da612d675eb6b3c68c678 failed 10 of 21, including all six transfers and the carried-in play. Candidate 0f907aa6ccf50eb5242916349b1d7dbe2f821312 changed only tools/mix.mjs; 21/21 passed, including unchanged B16298/owner 10/10.

## What changed

The offline clipper reader seeks changed-only shop, things and (cut only) hands histories. A matching keyed looping play, seat and absolute generation must agree with recorded ownership. The motor's checks validate the cutting tool's unique receipt and physical identity, not its position as the sound source. The corresponding hand must hold it exclusively. A pre-roll can already have transferred. Missing or invalid initial ownership leaves a static event; a later invalid owner, generation change or set freezes the last valid seat. Sampling ends before stop, even during fade. No new event, live work, level change or command change.

## Measurement

The fixture uses two shop purchases, staged held poses and heads, production hands and shop steps, and table release on drop/loss. It serializes changed-only TAKE_SLICES and isolates clip.cut events, round-trips worldTakeText/parseWorldTake and calls mixTake with shipped true, reverb false. This is not a headset, listening, reach, full-night or full-mix test.

At 60 Hz and 48 kHz, each share is (right energy − left energy) / total energy over 800 samples. The four windows start at local ticks 5, 12, 22 and 29. Left hand cuts Sal (center), right cuts Vince (listener's left). The second starts at 8, first exits at 16, ownership changes in snapshot 17, and the single voice stops at 30. Tick 41 has zero energy in both channels.

| First exit | Before | After |
| --- | --- | --- |
| Sal off, drop or tracking loss | 0, 0, 0, 0 | 0, 0, −0.59556, −0.59556 |
| Vince off, drop or tracking loss | −0.59556 all four | −0.59556, −0.59556, 0, 0 |
| Non-owner off | First seat throughout | Same PCM as before |

Legacy and direct static mixes match byte for byte. The test also checks a negative local play tick, a transient wrong generation, early stop, stray set, malformed plays, duplicate receipts, broken or missing tools, wrong hand and invalid man. Logs include unrounded shares and SHA-256 of left then right Float32 bytes. No WAV was written.

## Inputs and execution

- config/showcase.json SHA-256 3d02c4f1ecc29e5f5b276bf289e4aaa58d3cf542f89f97a8852d39cd8080f591
- public/audio/manifest.json SHA-256 82f6f9575137270e0d1c84360208fa6b4160b336a1e2653987e8949b7107866f
- sound|clip.cut|0, public/audio/opus/sfx/clip.cut.ogg SHA-256 2cabc3c64c02b300884becadd5ad7c84c37ae36d88ba63248d2a9b0434b93fe5, tracked blob c08ae766a2ad0b30cb957fe7c8760d1da256f676
- Existing sparse checkout and dependencies; no installs or lazy fetch during execution. Three starts: npm test -- tests/B16483/cut-track.test.ts tests/B16298/owner.test.ts before and after, then npm run typecheck (exit 0; sparse tests, not whole repository coverage). The after and typecheck logs show the test HEAD with candidate tools/mix.mjs in the working tree. All three logs include hashes, preflight free bytes, estimates, caps, time and exit status.
