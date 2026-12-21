# B16959 | Private technical result only — delivery HOLD

No hearing, acceptance, transport, manifest or shipping state. No blind verdict
enters this isolated measurement. Lead-authorized technical assembly on the
three immutable receipts at a7d1d49db915ff38c9d053d0f90ff39a5f96fa8a. The
supplement 23b952f879a9ccd169fb1210838e245cfa0cd090 changes only T3's record.
No audio in Git. The analysis used the three pinned private custody packets.

Two renders exhausted. Commands already used, not to run again:

    node_modules/.bin/tsx tests/B16959/technical.mjs
    node_modules/.bin/tsx tests/B16959/technical.mjs final

Both returned 1 for one MP3-only issue each. Initial MP3 left reversed closing
vs opening by 0.089755 dB. Final calibration used the midpoint correction
of the measured limiting margins across all three formats: turn T1 down another
0.191647 dB, still inside the analytic interval. On the final MP3, closing is
loudest on all views, but arithmetic fold T3 −5.476168 vs T1 −8.567520 dBFS
spans 3.091352 dB, 0.091352 over the limit. This is not a claim of impossibility.
PCM and Opus passed every measured check. No tolerance relaxed.

| Part | Source frames [from,to) | Master frames [from,to) | Gain dB | Marker |
|---|---|---|---:|---|
| T1 | 5280–24960 | 0–19680 | +5.363315 | release |
| T2 | 480–17760 | 34080–51360 | −3.690222 | reseat |
| T3 | 3360–19200 | 65760–81600 | −1.797646 | settled |

48 kHz PCM16 stereo, original sides, 81600 frames, two 14400-frame gaps.
No internal cuts, no pitch or time change, no fades or limiter. Higher aggregate
true peak reading −2.8 dBTP; no correction. PCM/Opus/MP3 FFmpeg true peaks
−2.8/−2.9/−3.6 dBTP. Each format decoded to 81600 frames; strongest local
normalized cross-correlation over ±32 frames was at lag zero for every region
on L, R and fold (27 checks). No mixed gameplay claim.

The contiguous master would start T3 1.370 s after Play, 1.120 s after the
15-tick close. Marker timing is a plan only: use offsets above on actual
deck transitions, never play the contiguous master in parallel.

Final measured PCM SHA-256: 2c56d7cf1b9333b2ee62686472ea0b5674f501fdb034a0c0adf31490d04b708d.
The blind copy matched this digest. Private technical record SHA-256:
e5bfa0122f30965cdbfd0235de7dfb89cf740d9a62822269c2e6e937f26ba191.
In the record calibration.intervals gives the original mathematical midpoints;
calibration.under and places give the final actual settings.
