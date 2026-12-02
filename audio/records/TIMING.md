# The timing data that ships, checked against each file's own sound (M23)

Written Dec 2, 2026, 4:17 AM MT by `node pipeline/sound/timing.mjs`. Rule: `kit/addenda/009`, section 4. No call was made. Nobody in the build can hear; the word times are those of a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz), STATED, not a hearing.

- How: each cut file's timing data (`audio/voice/cuts/<row>.json`) is read as words, from a word's first letter to its last. The file's sounding stretch is MEASURED (40 dB under the file's own peak, slices of 0.01 s). The tool's word times are those of the hearing that passed (else the first hearing). Words are paired in order; a word's start may differ by 0.1 s at most, and every word must lie inside the sounding stretch (0.02 s of slack at each end).
- 76 cut files: 34 outside the sound; 34 outside the tolerance; 3 within; 1 within, not every word found by the tool; 4 no words.
- THIS RECORD ONLY MEASURES. No row was timed again and no shipped timing was changed: the second half of section 4 (a row outside the tolerance is timed again with the tool at no cost) is not built. The tool's word times are coarse (a speech-to-text model, not a forced aligner): a row named here is a row to time again or to look at, not a proven fault.

## Rows not within the tolerance

| Row | Piece | State | Words | Found by the tool | Worst start difference (s) | The worst pair (word: timing data, tool) | Words outside the sound |
|---|---|---|---|---|---|---|---|
| `A1.02` | hand | outside the sound | 3 | 2 | 0.060 | gentlemen: 0.560, 0.620 | Ante |
| `A2.01` | hand | outside the tolerance | 5 | 5 | 0.320 | wild: 1.840, 1.520 | none |
| `A3.07` | hand | outside the tolerance | 3 | 3 | 0.110 | to: 0.350, 0.240 | none |
| `A5.01` | hand | outside the tolerance | 3 | 3 | 0.480 | cards: 0.480, 0.000 | none |
| `A5.07` | hand | outside the tolerance | 1 | 1 | 0.230 | one: 0.230, 0.000 | none |
| `A5.16` | hand | outside the tolerance | 6 | 6 | 0.260 | give: 0.260, 0.000 | none |
| `A5.20` | hand | outside the tolerance | 3 | 3 | 0.358 | dealer: 0.358, 0.000 | none |
| `A5.33` | hand | outside the tolerance | 4 | 4 | 0.230 | bets: 0.230, 0.000 | none |
| `A6.11` | hand | outside the tolerance | 9 | 9 | 0.200 | i: 2.400, 2.200 | none |
| `A6.22` | hand | outside the tolerance | 3 | 3 | 0.210 | lets: 0.210, 0.000 | none |
| `A6.27` | hand | outside the tolerance | 6 | 6 | 0.120 | feeling: 1.600, 1.480 | none |
| `A6.38` | hand | outside the tolerance | 4 | 4 | 0.160 | ill: 0.160, 0.000 | none |
| `A6.48` | hand | outside the tolerance | 4 | 4 | 0.434 | raise: 0.434, 0.000 | none |
| `A6.66` | hand | outside the tolerance | 2 | 2 | 0.230 | fold: 1.870, 1.640 | none |
| `A6.79` | hand | outside the tolerance | 4 | 4 | 1.050 | aw: 1.050, 0.000 | none |
| `A7.01` | hand | outside the tolerance | 2 | 2 | 0.130 | show: 0.130, 0.000 | none |
| `A7.09` | hand | outside the tolerance | 2 | 2 | 0.170 | vince: 0.810, 0.980 | none |
| `A9.16` | hand | outside the sound | 5 | 5 | 0.100 | is: 1.120, 1.220 | Two |
| `A10.18` | hand | outside the tolerance | 5 | 5 | 0.140 | for: 0.700, 0.560 | none |
| `A10.41` | hand | outside the tolerance | 4 | 4 | 0.790 | that: 1.930, 1.140 | none |
| `C6.19` | peanut | outside the sound | 9 | 9 | 0.140 | got: 1.440, 1.300 | glass! |
| `C6.20` | peanut | outside the sound | 11 | 11 | 0.430 | with: 2.890, 2.460 | peanut. |
| `C6.21` | peanut | outside the sound | 1 | 1 | 2.170 | heh: 2.170, 0.000 | Heh. |
| `C6.22` | peanut | outside the sound | 4 | 4 | 0.260 | laugh: 1.080, 0.820 | laugh? |
| `C6.23` | peanut | outside the sound | 6 | 6 | 0.360 | down: 2.380, 2.020 | down! |
| `C6.24` | peanut | outside the tolerance | 3 | 3 | 0.140 | no: 0.140, 0.000 | none |
| `C14.01` | head | outside the sound | 6 | 6 | 0.330 | friend: 1.650, 1.320 | head. |
| `C14.02` | head | outside the sound | 5 | 5 | 0.720 | nobody: 1.700, 0.980 | pal! |
| `C14.03` | head | outside the tolerance | 4 | 4 | 0.170 | lou: 0.170, 0.000 | none |
| `C14.04` | head | outside the tolerance | 1 | 1 | 0.710 | florida: 0.710, 0.000 | none |
| `D1.01` | debt | outside the sound | 7 | 7 | 0.270 | i: 2.290, 2.020 | you. |
| `D1.02` | debt | outside the sound | 1 | 1 | 0.467 | sixty: 0.467, 0.000 | Sixty. |
| `D1.03` | debt | outside the sound | 6 | 6 | 0.370 | im: 1.310, 0.940 | it. |
| `D1.04` | debt | outside the sound | 7 | 7 | 0.230 | you: 1.730, 1.500 | it. |
| `D1.11` | mustache | outside the tolerance | 7 | 7 | 0.160 | working: 2.440, 2.280 | none |
| `D1.12` | mustache | outside the tolerance | 7 | 7 | 0.170 | like: 0.650, 0.480 | none |
| `D1.13` | mustache | outside the tolerance | 5 | 5 | 0.250 | months: 1.430, 1.180 | none |
| `D1.14` | mustache | outside the tolerance | 3 | 3 | 0.210 | more: 2.310, 2.520 | none |
| `D1.79` | bottle | outside the tolerance | 10 | 10 | 0.180 | is: 0.520, 0.340 | none |
| `D1.80` | bottle | outside the sound | 11 | 11 | 0.120 | stuff: 0.880, 0.760 | It's bottle. |
| `D1.81` | bottle | outside the tolerance | 4 | 4 | 0.300 | never: 1.060, 0.760 | none |
| `D2.01` | weather | outside the tolerance | 13 | 13 | 0.200 | nine: 2.840, 2.640 | none |
| `D2.02` | weather | outside the sound | 4 | 3 | 0.530 | here: 1.810, 1.280 | go. |
| `D2.03` | weather | outside the sound | 19 | 19 | 0.227 | for: 4.947, 4.720 | True me. |
| `D2.04` | weather | outside the sound | 4 | 3 | 0.160 | signal: 0.000, 0.160 | A signal |
| `D2.05` | weather | outside the sound | 14 | 14 | 0.200 | she: 0.140, 0.340 | Like |
| `D2.06` | weather | outside the sound | 12 | 12 | 0.189 | the: 1.511, 1.700 | Kid, |
| `D2.07` | weather | outside the sound | 8 | 8 | 0.188 | what: 0.152, 0.340 | That's |
| `D2.08` | weather | outside the sound | 3 | 3 | 0.268 | it: 0.292, 0.560 | Why'd end? |
| `D2.09` | weather | outside the sound | 13 | 13 | 0.257 | she: 1.263, 1.520 | She |
| `D2.10` | weather | outside the tolerance | 1 | 1 | 0.607 | allergies: 2.133, 2.740 | none |
| `D2.11` | weather | outside the sound | 3 | 3 | 0.427 | an: -0.107, 0.320 | You're an |
| `D2.12` | weather | outside the sound | 9 | 9 | 0.507 | ill: 1.053, 1.560 | I got |
| `D2.70` | pride | outside the tolerance | 15 | 15 | 0.270 | horse: 1.410, 1.140 | none |
| `D2.71` | pride | outside the sound | 5 | 5 | 0.800 | you: 0.800, 0.000 | yourself? |
| `D2.72` | pride | outside the tolerance | 10 | 10 | 0.470 | in: 2.050, 1.580 | none |
| `D2.73` | pride | outside the tolerance | 4 | 4 | 0.160 | and: 0.160, 0.000 | none |
| `D2.74` | pride | outside the sound | 8 | 8 | 0.459 | ten: 1.761, 2.220 | First |
| `D2.75` | pride | outside the sound | 13 | 13 | 0.339 | big: 2.141, 2.480 | Then he |
| `D2.76` | pride | outside the sound | 1 | 1 | 0.269 | no: -0.269, 0.000 | No. |
| `D2.77` | pride | outside the sound | 7 | 7 | 0.539 | hat: 2.521, 3.060 | He stops. |
| `D2.78` | pride | outside the tolerance | 3 | 3 | 0.389 | whole: 0.471, 0.860 | none |
| `D2.79` | pride | outside the sound | 20 | 20 | 0.637 | cost: 2.883, 3.520 | The whole |
| `D2.80` | pride | outside the sound | 6 | 6 | 0.497 | had: -0.297, 0.200 | I had |
| `D2.81` | pride | outside the sound | 5 | 5 | 0.877 | you: -0.877, 0.000 | You never told me that. |
| `D2.82` | pride | outside the sound | 4 | 4 | 0.907 | was: -0.727, 0.180 | I was being polite. |
| `D2.83` | pride | outside the tolerance | 5 | 5 | 0.917 | race: 1.263, 2.180 | none |
| `D2.84` | pride | outside the sound | 5 | 5 | 0.957 | everybody: 0.223, 1.180 | Eventually. |

## Every row

| Row | Piece | State | Words | Found | Worst start difference (s) | Sound (s) |
|---|---|---|---|---|---|---|
| `A1.02` | hand | outside the sound | 3 | 2 | 0.060 | 0.040 to 1.090 |
| `A2.01` | hand | outside the tolerance | 5 | 5 | 0.320 | 0.030 to 2.060 |
| `A3.07` | hand | outside the tolerance | 3 | 3 | 0.110 | 0.030 to 0.810 |
| `A5.01` | hand | outside the tolerance | 3 | 3 | 0.480 | 0.030 to 1.220 |
| `A5.07` | hand | outside the tolerance | 1 | 1 | 0.230 | 0.150 to 0.720 |
| `A5.16` | hand | outside the tolerance | 6 | 6 | 0.260 | 0.030 to 3.430 |
| `A5.20` | hand | outside the tolerance | 3 | 3 | 0.358 | 0.030 to 1.200 |
| `A5.27` | hand | within | 5 | 5 | 0.050 | 0.030 to 1.040 |
| `A5.33` | hand | outside the tolerance | 4 | 4 | 0.230 | 0.030 to 1.350 |
| `A6.11` | hand | outside the tolerance | 9 | 9 | 0.200 | 0.020 to 2.880 |
| `A6.22` | hand | outside the tolerance | 3 | 3 | 0.210 | 0.030 to 1.270 |
| `A6.27` | hand | outside the tolerance | 6 | 6 | 0.120 | 0.020 to 2.140 |
| `A6.34` | hand | within | 1 | 1 | 0.060 | 0.030 to 0.580 |
| `A6.38` | hand | outside the tolerance | 4 | 4 | 0.160 | 0.030 to 1.190 |
| `A6.43` | hand | within | 5 | 5 | 0.080 | 0.020 to 2.070 |
| `A6.48` | hand | outside the tolerance | 4 | 4 | 0.434 | 0.030 to 1.970 |
| `A6.66` | hand | outside the tolerance | 2 | 2 | 0.230 | 0.030 to 2.430 |
| `A6.79` | hand | outside the tolerance | 4 | 4 | 1.050 | 0.030 to 3.300 |
| `A7.01` | hand | outside the tolerance | 2 | 2 | 0.130 | 0.030 to 0.620 |
| `A7.09` | hand | outside the tolerance | 2 | 2 | 0.170 | 0.030 to 2.380 |
| `A9.16` | hand | outside the sound | 5 | 5 | 0.100 | 0.030 to 1.970 |
| `A10.18` | hand | outside the tolerance | 5 | 5 | 0.140 | 0.030 to 1.720 |
| `A10.41` | hand | outside the tolerance | 4 | 4 | 0.790 | 0.030 to 3.210 |
| `C6.19` | peanut | outside the sound | 9 | 9 | 0.140 | 0.030 to 2.700 |
| `C6.20` | peanut | outside the sound | 11 | 11 | 0.430 | 0.030 to 4.130 |
| `C6.21` | peanut | outside the sound | 1 | 1 | 2.170 | 0.030 to 2.420 |
| `C6.22` | peanut | outside the sound | 4 | 4 | 0.260 | 0.030 to 1.560 |
| `C6.23` | peanut | outside the sound | 6 | 6 | 0.360 | 0.030 to 2.580 |
| `C6.24` | peanut | outside the tolerance | 3 | 3 | 0.140 | 0.030 to 0.850 |
| `C14.01` | head | outside the sound | 6 | 6 | 0.330 | 0.030 to 2.920 |
| `C14.02` | head | outside the sound | 5 | 5 | 0.720 | 0.030 to 3.350 |
| `C14.03` | head | outside the tolerance | 4 | 4 | 0.170 | 0.030 to 1.440 |
| `C14.04` | head | outside the tolerance | 1 | 1 | 0.710 | 0.030 to 1.010 |
| `D1.01` | debt | outside the sound | 7 | 7 | 0.270 | 0.030 to 2.930 |
| `D1.02` | debt | outside the sound | 1 | 1 | 0.467 | 0.030 to 0.760 |
| `D1.03` | debt | outside the sound | 6 | 6 | 0.370 | 0.030 to 2.100 |
| `D1.04` | debt | outside the sound | 7 | 7 | 0.230 | 0.030 to 2.370 |
| `D1.11` | mustache | outside the tolerance | 7 | 7 | 0.160 | 0.030 to 3.030 |
| `D1.12` | mustache | outside the tolerance | 7 | 7 | 0.170 | 0.030 to 2.080 |
| `D1.13` | mustache | outside the tolerance | 5 | 5 | 0.250 | 0.030 to 2.100 |
| `D1.14` | mustache | outside the tolerance | 3 | 3 | 0.210 | 0.030 to 3.270 |
| `D1.79` | bottle | outside the tolerance | 10 | 10 | 0.180 | 0.030 to 3.340 |
| `D1.80` | bottle | outside the sound | 11 | 11 | 0.120 | 0.060 to 3.600 |
| `D1.81` | bottle | outside the tolerance | 4 | 4 | 0.300 | 0.020 to 2.180 |
| `D1.82` | bottle | within, not every word found by the tool | 5 | 3 | 0.100 | 0.030 to 1.070 |
| `D1.r01` | debt | no words | 0 | 0 | n/a | 0.030 to 1.150 |
| `D1.r03` | mustache | no words | 0 | 0 | n/a | 0.030 to 2.160 |
| `D2.01` | weather | outside the tolerance | 13 | 13 | 0.200 | 0.030 to 3.220 |
| `D2.02` | weather | outside the sound | 4 | 3 | 0.530 | 0.030 to 2.970 |
| `D2.03` | weather | outside the sound | 19 | 19 | 0.227 | 0.030 to 5.610 |
| `D2.04` | weather | outside the sound | 4 | 3 | 0.160 | 0.030 to 1.180 |
| `D2.05` | weather | outside the sound | 14 | 14 | 0.200 | 0.030 to 3.340 |
| `D2.06` | weather | outside the sound | 12 | 12 | 0.189 | 0.030 to 4.910 |
| `D2.07` | weather | outside the sound | 8 | 8 | 0.188 | 0.000 to 2.320 |
| `D2.08` | weather | outside the sound | 3 | 3 | 0.268 | 0.030 to 0.960 |
| `D2.09` | weather | outside the sound | 13 | 13 | 0.257 | 0.030 to 4.190 |
| `D2.10` | weather | outside the tolerance | 1 | 1 | 0.607 | 0.020 to 3.450 |
| `D2.11` | weather | outside the sound | 3 | 3 | 0.427 | 0.030 to 0.930 |
| `D2.12` | weather | outside the sound | 9 | 9 | 0.507 | 0.030 to 2.430 |
| `D2.70` | pride | outside the tolerance | 15 | 15 | 0.270 | 0.020 to 4.780 |
| `D2.71` | pride | outside the sound | 5 | 5 | 0.800 | 0.030 to 2.410 |
| `D2.72` | pride | outside the tolerance | 10 | 10 | 0.470 | 0.030 to 3.620 |
| `D2.73` | pride | outside the tolerance | 4 | 4 | 0.160 | 0.020 to 1.440 |
| `D2.74` | pride | outside the sound | 8 | 8 | 0.459 | 0.030 to 2.810 |
| `D2.75` | pride | outside the sound | 13 | 13 | 0.339 | 0.030 to 4.150 |
| `D2.76` | pride | outside the sound | 1 | 1 | 0.269 | 0.000 to 0.930 |
| `D2.77` | pride | outside the sound | 7 | 7 | 0.539 | 0.020 to 3.350 |
| `D2.78` | pride | outside the tolerance | 3 | 3 | 0.389 | 0.030 to 1.830 |
| `D2.79` | pride | outside the sound | 20 | 20 | 0.637 | 0.030 to 5.490 |
| `D2.80` | pride | outside the sound | 6 | 6 | 0.497 | 0.020 to 1.830 |
| `D2.81` | pride | outside the sound | 5 | 5 | 0.877 | 0.020 to 1.140 |
| `D2.82` | pride | outside the sound | 4 | 4 | 0.907 | 0.020 to 1.360 |
| `D2.83` | pride | outside the tolerance | 5 | 5 | 0.917 | 0.030 to 2.660 |
| `D2.84` | pride | outside the sound | 5 | 5 | 0.957 | 0.030 to 2.390 |
| `D2.r01` | weather | no words | 0 | 0 | n/a | 0.000 to 1.700 |
| `D2.r04` | pride | no words | 0 | 0 | n/a | 0.000 to 0.740 |
