# B16865 · Offline cassette assembly proof

This measures a candidate, never authorizes a recording or exports an asset. It cannot buy, ship, play, change the register or change M50. It refuses an open buying gate. The mono assembly, float peak probe, and both codec round trips are temporary files removed on success and failure. Only a JSON measurement goes to stdout. No test sound belongs in the game.

## Commands

From a project checkout with dependencies installed, ffmpeg (libopus, libmp3lame, ebur128) and ffprobe:

```sh
node tests/B16865/dry.mjs
node pipeline/sound/tape-proof.mjs /path/to/separate-evidence "$REVIEW_SHA256"
```

The first uses only generated, amplitude-shaped test signals and invented fixture metadata, with no listening or services. The second requires an independently retained SHA-256 of the review file, not one read from the candidate directory by the program. It checks the chain of evidence against that digest. A digest proves byte identity, not who reviewed a sound, what it sounds like, usage rights, or that a claimed source is genuine. An independent reviewer must establish those facts before supplying a pin. The proof does not issue an approval even when all checks pass.

## Evidence contract

- Supply regular files review.json, T1.json, T2.json, T3.json, T1.wav, T2.wav, T3.wav. Hash original bytes, not reserialized objects. Strict JSON field sets; no approval flags. See tests/B16865/dry.mjs for the fixture constructor.
- review.json contains row (tape.load), kind (fixture or candidate), reviewer (nonempty), records. Each of the three records in T1 → T2 → T3 order contains key, identity (exact PART_ROWS part.what), recordSha256 (digest of that part's JSON). The identity is independently attested, not inferred from waveform shape.
- Each sidecar contains row, kind, key, call (distinct source reference), model (fixture or the project's configured sound model for a candidate), prompt (exact partPrompt), file (key plus .wav), sha256, frames, measured (pass), blind. Neither previous whole-take digest is allowed. PCM16 at 48 kHz, mono or stereo, in the project's 44-byte WAV layout only. Input bytes, actual frames, duration, no clipping, level, silence gaps and meaningful sound are checked independently; pass text alone is not enough. No interior cuts. Identical files and identical trimmed mono content are rejected; this is not a perceptual duplicate detector.
- blind is either {status: "not-run", reason: nonempty text} when unavailable, or {status: "recorded", answers: [...]}. Each answer has ask (unique ID), text (verbatim), identifies (matching key or null), excluded (boolean). These classifications require review, not a guessed transcript. One positive answer ends the check; after an initial negative, both further independent answers must pass. VHS is excluded. Not-run is disclosed, never converted to a hearing.

## Measurements and limits

The existing joinParts applies the project's T1 open, T2 drop, T3 shut order, 0.30 s gaps, relative peaks −2/−2/0 dB, M66 peak tolerances and maximum 3 s duration. The maximum of the mixer and FFmpeg true-peak measures governs the float join. More than 3 dB attenuation requires escalation. The proof checks the written mono master and the project's stereo Opus and MP3 sets, including each channel, current row checks, readback levels, part presence, gaps, T3 dominance and both peak readings. It rejects a missed ceiling instead of silently adjusting inputs. The output is measurement only, never a hearing or a release.

Dec 21, 2026, 11:22–11:23 AM MT on 9ffb52bc7e4709700c66e5db3bb9bac4b0b6320e. Three starts including setup (estimates 240/300/90 s; limits 480/600/180 s). Setup completed under one minute; the second stopped on a missing sparse-checkout dependency in 1.006 s. Restoring the tracked Blender JSON files let the last dry run execute in 1.805 s. It rejected 25 invalid cases. The positive fixture failed checkReadBack at the implicit mono-to-stereo conversion (−3.0 to −6.0 dB, just beyond the 3 dB allowance). The verifier now routes the same mono sample explicitly to left and right before encoding, preserving per-channel level. No check was changed. **That final mapping awaits an independent run; the end-to-end positive result is not yet verified.**
