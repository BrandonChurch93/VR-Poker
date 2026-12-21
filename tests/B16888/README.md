# VR Poker · B16888 cassette stereo measurement

This isolated tool measures the three original events for `tape.load`. It is not a buyer, a listening test, a register change or an exporter. M50 must be closed. No media survives the run. A successful fixture does not fill the missing row.

From the project root, after installing the locked dependencies, use Node 20 and FFmpeg/ffprobe with libopus, libmp3lame and ebur128. Keep the two existing rejected WAVs in the checkout for exclusion checks.

```sh
node tests/B16888/dry.mjs
node tools/cassette-b16888/prove.mjs /private/parts "$INDEPENDENT_REVIEW_SHA256"
```

The first command makes two temporary synthetic cases and runs negative controls. The second is only for independently sourced evidence. It prints measurements to stdout, never a media path. Never use a fixture digest as a candidate pin.

## Input chain

This retains the B16865 contract from cdf848f79472060493bf369e3740f9bdd4b63ba8. Each digest covers original bytes, including any newline. See the constructor in dry.mjs for an example of the exact field sets.

- Supply three untouched original one-second PCM16 48 kHz WAVs, T1.wav, T2.wav and T3.wav, mono or stereo with the project's 44-byte header. No interior edit, extract, reused event or substitution. The project has only a rejected whole take and its rejected remake, not three parts.
- Supply T1.json, T2.json and T3.json. Each contains row (`tape.load`), kind (`candidate`), key, call (unique original call reference), model (configured sound model), prompt (exact partPrompt), file, sha256, frames, measured (`pass`) and blind. The verifier rechecks the measurements.
- blind has status `not-run` and a nonempty reason, or status `recorded` and answers. Each answer contains unique ask, verbatim text, identifies (key or null), excluded (boolean). The reviewer classifies; VHS fails a vote. Stop on a positive first answer; after one negative, both remaining answers must pass.
- An independent reviewer checks originals against their receipts and identities, then supplies review.json with row, kind, reviewer and records in T1 open → T2 drop → T3 shut order. Each record contains key, identity (exact PART_ROWS what) and recordSha256 (original sidecar). Retain its SHA-256 separately before transfer. No approval fields.

The pin binds evidence, not authorship, source rights or meaning. Exact historical whole-file hashes and contiguous unchanged PCM excerpts are refused. Reprocessing cannot reliably be detected; an independent original-source check remains necessary.

## Reading the output

All indices are 48 kHz frames, ends exclusive. Trims use the union of the two original channel extents and fold, keeping internal quiet. A mono input supplies the same value to both sides; stereo stays L→L and R→R. The higher-peak side sets one level gain per event using the existing joinParts layout. Both sides get that same gain, never independent normalization. Gaps are 14,400 zero frames each; the row is at most three seconds.

The higher of mixer and FFmpeg true peak governs one common float gain. Both readings must hold at −1 dBTP on the float result, PCM16 master and each decoded codec. The tool rejects attenuation over 3 dB, notifies no service and makes no retry. Opus and MP3 both encode the identical stereo PCM master with explicit identity mapping. Checks run on left, right and fold. Additional conservative proof checks require exact decoded frame counts, per-event waveform cosine above 0.90 and stereo difference cosine above 0.80 where present, or dual-mono residual at most 1% of the source peak. The gap peak must stay at least 40 dB below the track peak. Rejection needs review, not relaxed shipping checks.

Unknown: actual cassette sound, independent hearing, browser decode and playback. No original parts or independent review were supplied with this task. Neither failed whole recording is recut for use.
