# B16042 · Does moving the roll and slap mask G4.21?

The lowest whole-line voice-over-rest result was **10.83 dB**, 0.83 dB above the 10 dB floor in this offline stress case. Relative to adding the identical sounds at their prior locations, changing position cost at most 0.01 dB on the printed line meter. Adding the roll itself cost up to 0.31 dB versus no insertion. No level change recommended from these numbers.

## Scope and seals

This is a synthetic sensitivity check, not a game take or a release verdict. The [retained R hand](https://github.com/BrandonChurch93/VR-Poker/tree/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025) has none of the three events. Its 346 plays, 116 used inputs and zero skips are unchanged. The [B16036 red and green rows](https://github.com/BrandonChurch93/VR-Poker/tree/9728708f1a1120b5b45b52e4474e070736680030/tests/B16036) are the source of both coordinates, not their timing here. No physical replay.

- Clean R 3aac0ae8f17139aab6d6deba5c8840052cbc8451, tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2. Take and original mix receipt SHA-256 asserted in [sensitivity.mjs](sensitivity.mjs). All reused shipped files checked against the receipt; the three additional Opus digests are in [run.log](run.log).
- [T 65f61fb5](https://github.com/BrandonChurch93/VR-Poker/commit/65f61fb564e9ef5ac2f9708626cf687d43efdffd), tree 483dcc5a4eadaa00e0b95c3a4ab351a58d582cd5. The [S to T diff](https://github.com/BrandonChurch93/VR-Poker/compare/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206...65f61fb564e9ef5ac2f9708626cf687d43efdffd) has the same four shop blobs as [457c14c1](https://github.com/BrandonChurch93/VR-Poker/commit/457c14c1bc20680020fc1f01e37efbed7a522dcc) plus moves.ts from [e2bf5641](https://github.com/BrandonChurch93/VR-Poker/commit/e2bf5641ed6298a768ec80d7e810ad980e3369e6). The [R to S diff](https://github.com/BrandonChurch93/VR-Poker/compare/3aac0ae8f17139aab6d6deba5c8840052cbc8451...1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206) does not change these mixer inputs. T's runtime was not launched.
- One supervised start only, 2026-12-21 09:17:27–09:17:46 UTC, estimate 30 s, group SIGKILL cap 60 s, PGID 24296, exit 0. Free before and after 16,499,527,680 B. From R cwd: `timeout --signal=KILL 60s bash -c 'echo PGID=$$; exec node ../evidenceR/tests/B16042/sensitivity.mjs'`. One control and twelve variants in memory, 23 distinct shipped inputs, 0 skipped. No exported audio, paid calls, builds, installs, browsers, full hand reruns or product changes. ElevenLabs usage 0.

## Method

The diagnostic uses [the same exported loader and renderMix arguments as mixTake](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tools/mix.mjs#L484-L513), caching shipped decodes. R ticks [2800,3330) plus the four already-running bed histories, original listener positions and original event order. Rebased context, not a sample-identical extraction. Control agrees with the R receipt on G4.21's 11.14 dB over rest and 12.13 over plain. The 0.4 s block grid shifts: control 24/34 versus R 25/34 above floor. Do not substitute block counts for the line rule.

Either coins.break and coins.scatter together or hit.slap alone; take index 0, gain and rate 1, offset 0, no loop. Place them at G4.21 tick 2986 or 2991 (+83.33 ms). Both listener positions [−0.000004, 1.199996, 0.899996] m. Roll old → point 1.011 → 0.598 m, slap 1.087 → 1.121 m. Bound = 0.5 m at listener height directly right for roll, left for slap, maximizing the dry near-ear coefficient, not necessarily the summed peak. A1.11 ends at G4.21 onset: both placements test existing speech duck, not attack from silence.

## Results

Each cell below gives old → point → near-side bound. Peaks are summed stereo program channels individually in dBTP, not solo effect peaks. Impact window [2986,3016) includes the first 0.5 s. The [raw log](run.log) also records the full crop before/after program adjustment, whole-line voice above plain effects, and the lowest in-line block.

| Insertion | Whole line over rest (dB) | Impact raw L | Impact raw R |
|---|---|---|---|
| None | 11.14 | −3.990 | −4.454 |
| Pair +0 | 10.83 → 10.83 → 10.83 | −4.023 → −4.014 → −4.001 | −4.477 → −4.484 → −4.487 |
| Pair +5 | 10.84 → 10.83 → 10.83 | −3.992 → −3.997 → −4.003 | −4.424 → −4.420 → −4.413 |
| Slap +0 | 11.10 → 11.10 → 11.10 | −3.990 throughout | −4.454 throughout |
| Slap +5 | 11.10 → 11.11 → 11.10 | −3.990 throughout | −4.453 throughout |

Over [2986,3256), 4.5 s including the coin scatter, raw L ranged −3.156 to −3.111; R was −1.934 throughout (0.934 dB below ceiling). Raw subtracts the exact program gain in dB from the stock meter's normalized per-ear readings. Applying R's printed −1.21 dB instead gives R −3.144 dBTP. The crop's own normal gain was −2.21 or −2.22 dB, yielding −18 LUFS, −4.14 or −4.15 dBTP across the crop, never peak-held. The original whole program remains peak-held at −1.01 dBTP, only 0.01 dB reserve.

All variants retained 24 of 34 in-line blocks above 10 dB; the lowest fell from −12.80 to −13.14 dB in the pair case. Short-term audibility remains a listening question. This does not establish an actual T collision with speech, a worst waveform phase, other takes, an unducked onset, live HRTF, guard response, codec delivery or headset levels. A future real observation would need contemporaneous T sound rows, listener trajectory and guarded live-graph measurements; no closed comparison was restarted.
