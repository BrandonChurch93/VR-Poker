# F1.17: the second burst of its first two takes, cut for trial, beside D2.r04 (the lead's B4818 (2), Dec 9, 2026)

TRIALS only. Not shipped, not in the game's list, played by no code. Made with no call and 0 credits from takes already bought. No rule of any tool is changed: the tool's 0.15 s of kept silence and its 5 ms fade stand for everything that ships. F1.17 stays out of Vince's pool and D2.r04 stands in for it until Brandon's word (B4697, B4711).

How any of it sounds: UNKNOWN; nobody in the build has heard it. No part is called a breath or a laugh by ear until Brandon has heard it (B582). On a headset: UNKNOWN. Every figure below is MEASURED on the files as they lie (print: `pipeline/sound/scratch/look/mend/b4818/cut/cut.out`), written Dec 9, 2026, 2:18 AM MT.

## The one wav for Brandon

`D2.r04.F1.17.and.two.trial.cuts.wav`: 6.430 s, 48 kHz, one channel, 16 bit, 617,324 bytes; sha256 `a42b484f60208746bf9e22d7c9477ac19a9549a3223d6b7f82bdcaeec75fc9fd`. Six parts with 0.5 s of digital silence between them (every sample of each silence is 0). The samples of each part are byte for byte those of its own file (0 differ). Loudest sample of the whole file -11.8 dBFS.

| part | from, to (s) | what | file | level moved |
|---|---|---|---|---|
| 1 | 0.000 to 0.740 | the cue D2.r04 as it stands in for F1.17 | `audio/voice/cuts/D2.r04.wav` | none |
| 2 | 1.240 to 2.110 | F1.17's cut he already has (of the fourth take, `[faint] Hmm.`) | `audio/voice/cuts/F1.17.wav` | none |
| 3 | 2.610 to 3.190 | trial cut of the first take, as it is | `F1.17.take1.burst2.wav` | none |
| 4 | 3.690 to 4.270 | trial cut of the second take, as it is | `F1.17.take1.remake.burst2.wav` | none |
| 5 | 4.770 to 5.350 | trial cut of the first take, raised to D2.r04's loudness | `F1.17.take1.burst2.raised.wav` | +7.1 dB |
| 6 | 5.850 to 6.430 | trial cut of the second take, raised to D2.r04's loudness | `F1.17.take1.remake.burst2.raised.wav` | +5.6 dB |

## The two trial cuts

Both takes were sent as `[one breath out through the nose] ...` in Vince's voice on `eleven_v4` (Dec 7, 2026, 12:17:37 PM MT and 12:19:03 PM MT), 2.240 s each, and hold two bursts as the stop-start check counts them (`faceFields` of `pipeline/sound/lib/noword.mjs`: 10 ms slices within 25 dB of the loudest slice). The first burst of each is pitched over the bar (20.4 and 12.3 in 100); the cut takes the second burst alone.

- `F1.17.take1.burst2.wav`: of `audio/voice/source/F1.17.take1.wav`, bursts 0.09 to 0.81 s and 1.41 to 1.89 s; cut 1.360 to 1.940 s of the take.
- `F1.17.take1.remake.burst2.wav`: of `audio/voice/source/F1.17.take1.remake.wav`, bursts 0.10 to 0.85 s and 1.50 to 1.98 s; cut 1.450 to 2.030 s of the take.
- Kept each side of the burst: 0.05 s (the lead's number).
- The fade, this owner's choice: 0.05 s, linear, at both ends; that is the whole kept part on each side and no more. Between the two fades all 23,040 samples of each cut are the take's own (0 differ), so no sample of the burst is changed. Why not the tool's 5 ms: the cut's end stands in the take's dying sound and not in silence. The take's level in the 10 ms before the cut's end is -57.2 dB (first take) and -56.8 dB (second), and in the 10 ms at the cut's start -67.2 dB and -67.9 dB; the take falls to its floor of about -85 dB only at 2.15 s and 2.16 s, 0.26 s and 0.18 s after the burst as the check counts it (`edges.out`). A 5 ms fade would take that level to nothing inside 5 ms; this one takes it down across the 0.05 s kept. Whether either is heard: UNKNOWN.
- Left out of each cut by the 0.05 s: the take's sound after the cut's end, 1.94 to 2.15 s of the first take (falling from -57 dB to -85 dB) and 2.03 to 2.16 s of the second.
- The raised copies: gain = D2.r04's loudness less the cut's own, by the repo's `loudness()` (ffmpeg's ebur128): -29.4 less -36.5 = +7.1 dB (times 2.2646) and -29.4 less -35.0 = +5.6 dB (times 1.9055). Samples clipped: 0 and 0. Each raised copy reads -29.4 LUFS when measured again. A limit of the measure: a file of 0.58 s gives ebur128 few of its 0.4 s blocks; the mean level of the whole file is given beside it.

## MEASURED, each cut and D2.r04 beside it

| | D2.r04 | F1.17's cut (fourth take) | first take, burst 2 | second take, burst 2 | first, raised | second, raised |
|---|---|---|---|---|---|---|
| length | 0.740 s | 0.870 s | 0.580 s | 0.580 s | 0.580 s | 0.580 s |
| bytes | 71,118 | 83,598 | 55,724 | 55,724 | 55,724 | 55,724 |
| pitched frames of sounding | 1 of 141 | 54 of 149 | 1 of 109 | 1 of 109 | 1 of 109 | 1 of 109 |
| pitched in 100 (a breath's bar: at most 5) | 0.7 | 36.2 | 0.9 | 0.9 | 0.9 | 0.9 |
| loudest sample, dBFS | -11.8 | -12.0 | -22.9 | -22.1 | -15.8 | -16.5 |
| true peak, dBFS | -11.8 | -12.0 | -22.5 | -21.9 | -15.4 | -16.3 |
| loudness, LUFS | -29.4 | -25.3 | -36.5 | -35.0 | -29.4 | -29.4 |
| mean level of the whole file, dB | -31.5 | -26.2 | -39.5 | -37.4 | -32.4 | -31.8 |
| stop-start check: bursts | 1 of 0.57 s, no gap | 1 of 0.27 s, no gap | 1 of 0.51 s, no gap | 1 of 0.50 s, no gap | 1 of 0.51 s, no gap | 1 of 0.50 s, no gap |
| named stop-start | no | no | no | no | no | no |
| first sample; largest sample and largest step in the first 5 ms (of 32,768) | 0; 59; 14 | 0; 35; 4 | 0; 1; 1 | 0; 2; 1 | 0; 2; 2 | 0; 4; 2 |
| last sample; largest sample and largest step in the last 5 ms | 0; 92; 11 | 0; 3; 2 | 0; 9; 2 | 0; 7; 1 | 0; 20; 5 | 0; 13; 2 |

No step at either end of any of the six: each begins and ends on a sample of 0, and the largest step between two samples in the first and the last 5 ms is 14 of 32,768 (-67.4 dBFS, D2.r04's own) at the most.

sha256 of the four trial files: `F1.17.take1.burst2.wav` `8dfd565b64f9a2d4e4b815743327ce338e8758152d1c0083e5889beeee606cef`; `F1.17.take1.remake.burst2.wav` `d1b83d994fe9ee11893523d09bf41afcdb62fea3775612b2412e1ce54fbfd419`; `F1.17.take1.burst2.raised.wav` `102b02d8e3b95bbb2f85d6cda1c77572b3f824b28918e9e09b6e7ae6e80972f1`; `F1.17.take1.remake.burst2.raised.wav` `f6e3ffc69d93eeca4b503b84326b2200d1041dfb5a10e7c490ab9f52e7884d35`.

The measures: `pitchedShare`, `burstsOf`, `faceFields` and `noWordReasons` of `pipeline/sound/lib/noword.mjs` (the pitch tool's own frames, `pipeline/sound/lib/pitch.mjs`); `loudness()` of `pipeline/sound/lib/files.mjs`. The pitched count of the second take's burst read 0 of 109 with no fade in the costed list (`pipeline/sound/scratch/look/mend/b4781/list/bursts.out`) and reads 1 of 109 with this fade.

Made again, from the clone's root: `node pipeline/sound/scratch/look/mend/b4818/cut/cut.mjs audio/trials/b4818` (the same five sha256 on a second run: MEASURED).
