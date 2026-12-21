# Donnie, D4.05 · listener translation during one unbroken play

Compare the [fixed listener](VR-Poker-D4.05-fixed.wav) with the [recorded path](VR-Poker-D4.05-recorded.wav). The opening words provide a control. The listener moves to the right through “doesn't even like Florida.” Donnie remains on the right; the right-over-left advantage on “Florida” drops by **1.70 dB** compared with the fixed version.

Caption for both, 0.000–2.380 s (complete file; trailing time is for room decay): **Donnie: “I heard he doesn't even like Florida.”** The words below use the shipped timing data, not a new transcription. The original sound starts at 00:27.800 of the scripted capture (tick 1668 at 60 Hz), ends at 00:30.180, and was not stopped or replaced. The original game talk state spans night ticks [3746, 3889), with cutTick null.

## Measured on the delivered PCM

| Word window, seconds | Fixed R/L, dB | Recorded R/L, dB | Change, dB |
|---|---:|---:|---:|
| I · 0.12–0.28 | 9.497 | 9.497 | 0.000 |
| heard · 0.36–0.60 | 9.558 | 9.558 | 0.000 |
| he · 0.68–0.76 | 8.990 | 8.989 | −0.001 |
| doesn't · 0.84–1.00 | 9.415 | 8.883 | −0.532 |
| even · 1.08–1.32 | 9.160 | 7.897 | −1.264 |
| like · 1.40–1.56 | 9.535 | 7.970 | −1.565 |
| Florida. · 1.64–2.12 | 9.322 | 7.621 | −1.700 |

R/L is ten times the base-10 logarithm of right energy over left energy, including the room, in each half-open window. A paired comparison removes the effect of the common stereo master gain within each version. Room reflections and changing syllables mean even fixed-head ratios need not be constant. The [receipt](receipt.json) includes unrounded-to-table values, head examples, file hashes, inputs and mix records.

| 48 kHz stereo PCM16 · 186,400 frames · 3.8833 s each | Integrated LUFS | True peak dBTP | Sample peak L / R dBFS | Stock program gain dB |
|---|---:|---:|---:|---:|
| Fixed | −18.572 | −1.010 | −10.460 / −1.010 | −1.08 |
| Recorded | −18.495 | −1.010 | −9.756 / −1.010 | −1.01 |

Both use the shipped Opus source, event gain and rate 1, file gain +1.20 dB, placement +1.55 dB, stock room, ducking and peak-constrained program leveling. No manual gain or post-processing. The master for each isolate is not the master of the full hand. Loudness and true peak were measured on the stored PCM with the product meter.

## Provenance and limits

- This is an offline, voice-only diagnostic, not a game take, old-versus-new mixer comparison, microphone recording, browser or headset test. Both files use B16217. Perceived quality and audibility are **unknown**.
- The [B15967 visit](https://github.com/BrandonChurch93/VR-Poker/tree/a468be4d1f4e5205a1697a7908aba9e7bd410ef6/tests/B15967) had 8,980 [listener observations](https://github.com/BrandonChurch93/VR-Poker/blob/1f82b0f427abf75f168b7fc15d08d1f79e472df1/tests/B15970/observed/listener-api.json) stationary to floating-point precision. Instead, the [B16025 R capture](https://github.com/BrandonChurch93/VR-Poker/tree/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025) (seed 1987, night offset 2078) already contained 7,857 hand slices. These are recorded **scripted gameplay** positions, not tracked human motion. No hand was replayed.
- The [observer](listen.mjs) uses stock listenerOf at original take ticks, rebases only the time origin of the isolated event, and sends one play to mixTake with shipped enabled. Fixed holds the initial position. Recorded uses 100 distinct head positions over the line, x spanning 0.000004–0.122535 m. The mixer faces −Z and ignores orientation. The mouth remains at [0.6654, 1.2062, −0.0014] m. The recorded path is not an invented lean. The in-memory dispatch shape is not an exported capture.
- [Script](../../script/lines.json), [level and timing manifest](../../public/audio/manifest.json), [D4.05 Opus](../../public/audio/opus/voice/D4.05.ogg) (same Git blob in both trees), [voice ledger row 555](../../audio/LEDGER.csv#L555) and [project asset terms](../../ASSETS.md#L53): fictional Donnie, ElevenLabs eleven_v4, D4.05.take1, retained cut. No music, new generation, credits or changes to source audio. Existing ledger 25,407/25,000. The project records conditional commercial use for eligible paid-plan, non-beta output under [ElevenLabs terms](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform); the ledger alone does not verify plan or beta eligibility.

## Execution record

Product c929271d399d4525e66ba2418a896f3c59b856ce, tree 467c50a594affc3647277cbc05dcf42147b7e47d. Clean observer 3d721c307d8b7c5a8b5a3d9221185908d6f09d20 adds only tests/B16227/listen.mjs. The script checks cleanliness before and after and writes to ignored storage. No changes to stock code, tests, pinned dependencies or config.

December 21, 2026, Mountain time:

1. 03:46:02–03:46:20, setup 240 s estimate / 480 s hard cap. Sparse Git checkout, separate object-ID copies in out/, manifest Git hash 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 SHA-256 verified, pinned npm ci --ignore-scripts --no-fund --no-audit. Free bytes 18,639,675,392 initially; 17,903,058,944 pre-install.
2. 03:47:18, 90/180 s, PGID 2400. Import failed in 0.807 s before mixing because sparse checkout lacked audio/FORMAT.json. No output.
3. 03:47:31–03:47:37, 90/180 s, PGID 2578, 6.721 s, exit 0. Included original FORMAT and imported pipeline JSONs from product. Free bytes 17,439,330,304 before sparse addition, 17,439,178,752 before observer, 17,428,275,200 and 17,427,525,632 before the two mixes. No more starts.

Recipe for audit: in the clean observer checkout, use out/work/B16227-input/R.json (uncompressed preview01.wholehand.take.json.gz from B16025) and out/work/B16227-input/listener.json (B15970 listener-api.json). The script verifies both SHA-256 values before mixing. With a separately verified reference copy and pinned dependencies as above, the observer command was:

```sh
export VRPOKER_REFERENCE_COPY="$PWD/out/work/B16227-copy"
node tests/B16227/listen.mjs out/work/B16227-pair
```

The parent shell enforced the 180 s group kill deadline. Both WAV files are 745,644 bytes each; their SHA-256 values are in receipt.json.
