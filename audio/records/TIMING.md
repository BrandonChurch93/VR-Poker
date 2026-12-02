# The timing data that ships, checked against each file's own sound and timed again (M23)

Written Dec 2, 2026, 5:11 AM MT by `node pipeline/sound/timing.mjs`. Rule: `kit/addenda/009`, section 4. No call was made and no credits were spent. Nobody in the build can hear: the word times are those of tools (STATED, not a hearing); where a file sounds is MEASURED.

- The tool: a forced aligner, torchaudio 2.9.1 on torch 2.9.1, forced_align, model WAV2VEC2_ASR_BASE_960H (MIT), CPU, one channel at 16 kHz. Its record, licences and how it was picked: `pipeline/sound/align/TOOL.md`. Its answers are kept in `audio/records/aligned.json`. The second tool, compared only: faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz.
- The check: each cut's timing data is read as words, from a word's first letter to its last. Every word must start and end inside the file's sounding stretch (40 dB under the file's own peak, slices of 0.01 s, 0.02 s of slack at each end), and its start and its end must each lie within 0.1 s of where the tool finds that word.
- A row that passes ships the service's letter times as they came. A row that does not is timed again by the tool and ships the tool's times; the service's data stays as it came in `audio/voice/source/<take>.json`, and the letters as they came (moved to the cut's start) stay in the cut's own JSON under `charactersAsCame`, which does not ship. A row the tool cannot time is named below with its numbers and ships marked `passed: false`.
- 76 cut files: 4 no words; 10 within the tolerance as it came; 59 timed again; 3 not timed: the tool could not place the words. THIS RUN ONLY MEASURED: no timing was written.

## Rows the tool could not time (named for the manager)

| Row | Piece | State | Why | The file sounds (s) | The words as they came, which ship (s) | Inside the sound as they came | The tool's words (s, score) |
|---|---|---|---|---|---|---|---|
| `A5.07` | hand | not timed: the tool could not place the words | the tool is not sure of "One." (score 0.048, at 0.546 to 0.607 s): its own score for the word is under 0.1 | 0.150 to 0.720 | One. 0.230 to 0.630 | yes | One. 0.546 to 0.607 (0.048) |
| `C6.21` | peanut | not timed: the tool could not place the words | the tool's "Heh." (0.202 to 1.552 s) holds a measured silence of 0.31 s, longer than the tolerance: one word is not said across a silence | 0.030 to 2.420 | Heh. 2.170 to 2.420 | no: Heh. | Heh. 0.202 to 1.552 (0.38) |
| `D1.13` | mustache | not timed: the tool could not place the words | the tool is not sure of "It" (score 0.021, at 0.16 to 0.2 s): its own score for the word is under 0.1 | 0.030 to 2.100 | It 0.070 to 0.230; took 0.310 to 0.550; me 0.630 to 0.870; eight 0.950 to 1.190; months! 1.430 to 1.990 | yes | It 0.160 to 0.200 (0.021); took 0.321 to 0.521 (0.993); me 0.641 to 0.722 (0.996); eight 0.982 to 1.143 (0.945); months! 1.403 to 1.924 (0.644) |

- `C6.21`, the manager's call M33: "Heh." ended at 2.730 s as it came and the file stops sounding at 2.420 s (MEASURED: slices of 0.01 s, within 40 dB of the file's peak); its end ships as 2.420 s. Nothing else of the row's timing is changed; the row stays not passed. The letters as they came stay in the cut's own JSON under `charactersAsCame`.

## Proof (a): the tool against the service's letters on the takes voiced one line at a time

The rows of `hand` were voiced alone (M17). The tool was run on each take file itself (`audio/voice/source/`), where the service's letter times are as they came. Differences are the tool's time minus the service's. Neither side is a hearing: this table gives how far the two lie apart, and proof (d) says which side the sound supports.

- Word starts, 86 words: median 0.014 s, mean 0.003 s, spread (standard deviation) 0.097 s, 9 in 10 within 0.145 s, largest 0.439 s, 71 of 86 within 0.1 s.
- Word ends, 86 words: median -0.005 s, mean -0.020 s, spread (standard deviation) 0.067 s, 9 in 10 within 0.107 s, largest 0.214 s, 76 of 86 within 0.1 s.
- Left out of the two lines above: `A5.07` (its take holds the word twice, M27).

| Row | Take | Words | Largest start difference (s) | Largest end difference (s) |
|---|---|---|---|---|
| `A1.02` | A1.02.take1 | 3 | Ante: 0.144 (service 0.160, tool 0.304) | gentlemen.: 0.055 (service 1.120, tool 1.175) |
| `A2.01` | A2.01.take1 | 4 | Five-card: -0.206 (service 0.307, tool 0.101) | wild.: -0.083 (service 2.080, tool 1.997) |
| `A3.07` | A3.07.take1 | 3 | you.: 0.195 (service 0.560, tool 0.755) | to: 0.152 (service 0.480, tool 0.632) |
| `A5.01` | A5.01.take1 | 3 | Cards,: -0.439 (service 0.520, tool 0.081) | Cards,: -0.094 (service 0.560, tool 0.466) |
| `A5.07` | A5.07.take1.remake | 1 | One.: 0.196 (service 1.600, tool 1.796) | One.: -0.022 (service 2.000, tool 1.978) |
| `A5.16` | A5.16.take1 | 5 | three: 0.024 (service 0.720, tool 0.744) | three: -0.214 (service 1.280, tool 1.066) |
| `A5.20` | A5.20.take1 | 3 | Dealer: -0.277 (service 0.378, tool 0.101) | Dealer: 0.026 (service 0.400, tool 0.426) |
| `A5.27` | A5.27.take1 | 5 | new: 0.069 (service 0.560, tool 0.629) | for: 0.067 (service 0.400, tool 0.467) |
| `A5.33` | A5.33.take1.remake | 4 | twenty: -0.091 (service 0.800, tool 0.709) | now.: -0.104 (service 1.360, tool 1.256) |
| `A6.11` | A6.11.take1 | 9 | trap: -0.145 (service 1.413, tool 1.268) | a: -0.119 (service 1.307, tool 1.188) |
| `A6.22` | A6.22.take1 | 3 | find: -0.113 (service 0.640, tool 0.527) | Let's: -0.054 (service 0.480, tool 0.426) |
| `A6.27` | A6.27.take1 | 6 | I'm: 0.061 (service 0.080, tool 0.141) | got: 0.091 (service 1.280, tool 1.371) |
| `A6.34` | A6.34.take1 | 1 | Call.: 0.003 (service 0.160, tool 0.163) | Call.: 0.032 (service 0.560, tool 0.592) |
| `A6.38` | A6.38.take1 | 4 | pay: -0.034 (service 0.480, tool 0.446) | look.: -0.107 (service 1.120, tool 1.013) |
| `A6.43` | A6.43.take1 | 5 | it.: 0.117 (service 1.760, tool 1.877) | I: -0.071 (service 1.120, tool 1.049) |
| `A6.48` | A6.48.take1 | 4 | Raise,: -0.343 (service 0.464, tool 0.121) | Raise,: -0.116 (service 0.560, tool 0.444) |
| `A6.66` | A6.66.take1 | 2 | fold.: 0.014 (service 1.920, tool 1.934) | fold.: -0.083 (service 2.400, tool 2.317) |
| `A6.79` | A6.79.take1 | 4 | on: 0.213 (service 2.000, tool 2.213) | out.: -0.162 (service 3.280, tool 3.118) |
| `A7.01` | A7.01.take1 | 2 | 'em.: 0.052 (service 0.640, tool 0.692) | 'em.: -0.067 (service 0.800, tool 0.733) |
| `A7.09` | A7.09.take1 | 2 | again.: 0.094 (service 1.680, tool 1.774) | Vince,: -0.151 (service 1.360, tool 1.209) |
| `A9.16` | A9.16.take1 | 5 | Is: 0.092 (service 1.280, tool 1.372) | pair.: -0.094 (service 0.800, tool 0.706) |
| `A10.18` | A10.18.take1 | 5 | That: 0.042 (service 0.160, tool 0.202) | jacket.: 0.057 (service 1.600, tool 1.657) |
| `A10.41` | A10.41.take1 | 4 | was: -0.066 (service 2.520, tool 2.454) | Damn!: -0.095 (service 0.960, tool 0.865) |

## Proof (b): every word the tool places lies inside the file's sounding stretch

- 72 lines, 423 words placed by the tool. Words that start or end outside the file's sounding stretch: 1 (`A6.48`: table.).
- A harder measure than the rule asks: words whose start or end lies in a measured silence inside the file (more than 0.02 s from any sounding slice): 2 (`A6.38`: I'll; `A6.48`: table.).
- Words that hold a measured silence longer than 0.1 s inside them (the tool's answer is not used for such a row): 1 (`C6.21`: Heh. (0.310 s)).

## Proof (c): the tool against the speech-to-text word times

- 72 lines with a kept hearing, 421 words paired. Word starts that differ by more than 0.1 s: 202, on 66 lines.
- Of those 202, where the two starts lie against the measured sound: the aligner's start lies on sound and the speech-to-text start in silence or outside the file's sound: 38; the other way round: 0; both lie on sound (the sound cannot say): 164; neither: 0.

| Row | Words paired | Starts apart by more than the tolerance | The largest (word: aligner, speech-to-text) | The sound supports |
|---|---|---|---|---|
| `A2.01` | 5 | 3 | card: 0.061, 0.280 | both lie on sound (3) |
| `A3.07` | 3 | 1 | to: 0.343, 0.240 | both lie on sound (1) |
| `A5.07` | 1 | 1 | one: 0.546, 0.000 | the aligner (1) |
| `A5.16` | 6 | 4 | give: 0.241, 0.000 | the aligner (2); both lie on sound (2) |
| `A5.20` | 3 | 2 | one: 0.973, 0.700 | both lie on sound (2) |
| `A5.33` | 4 | 3 | bets: 0.242, 0.000 | the aligner (1); both lie on sound (2) |
| `A6.11` | 9 | 3 | i: 2.335, 2.200 | both lie on sound (3) |
| `A6.22` | 3 | 2 | out: 0.926, 0.680 | the aligner (1); both lie on sound (1) |
| `A6.27` | 6 | 1 | im: 0.141, 0.000 | both lie on sound (1) |
| `A6.38` | 4 | 1 | ill: 0.141, 0.000 | the aligner (1) |
| `A6.43` | 5 | 1 | it: 1.877, 1.680 | both lie on sound (1) |
| `A6.48` | 4 | 1 | table: 1.567, 1.460 | both lie on sound (1) |
| `A6.66` | 2 | 2 | fold: 1.867, 1.640 | both lie on sound (2) |
| `A6.79` | 4 | 3 | aw: 1.224, 0.000 | the aligner (1); both lie on sound (2) |
| `A7.01` | 2 | 2 | them: 0.485, 0.320 | the aligner (1); both lie on sound (1) |
| `A7.09` | 2 | 2 | again: 1.727, 1.500 | both lie on sound (1); the aligner (1) |
| `A9.16` | 5 | 2 | that: 1.474, 1.340 | both lie on sound (2) |
| `A10.18` | 5 | 3 | for: 0.688, 0.560 | the aligner (1); both lie on sound (2) |
| `A10.41` | 4 | 3 | that: 1.926, 1.140 | both lie on sound (3) |
| `C6.19` | 9 | 1 | in: 0.101, 0.000 | the aligner (1) |
| `C6.20` | 11 | 10 | with: 2.867, 2.460 | the aligner (1); both lie on sound (9) |
| `C6.21` | 1 | 1 | heh: 0.202, 0.000 | the aligner (1) |
| `C6.22` | 4 | 3 | laugh: 1.033, 0.820 | both lie on sound (3) |
| `C6.23` | 6 | 3 | laughed: 0.541, 0.320 | the aligner (1); both lie on sound (2) |
| `C6.24` | 3 | 1 | no: 0.123, 0.000 | the aligner (1) |
| `C14.01` | 6 | 4 | touched: 1.923, 1.700 | both lie on sound (4) |
| `C14.02` | 5 | 4 | nobody: 1.504, 0.980 | both lie on sound (4) |
| `C14.03` | 4 | 3 | lou: 0.182, 0.000 | the aligner (1); both lie on sound (2) |
| `C14.04` | 1 | 1 | florida: 0.161, 0.000 | the aligner (1) |
| `D1.01` | 7 | 6 | i: 2.264, 2.020 | the aligner (1); both lie on sound (5) |
| `D1.02` | 1 | 1 | sixty: 0.164, 0.000 | the aligner (1) |
| `D1.03` | 6 | 4 | im: 1.309, 0.940 | the aligner (1); both lie on sound (3) |
| `D1.04` | 7 | 3 | it: 2.229, 2.040 | the aligner (1); both lie on sound (2) |
| `D1.11` | 7 | 2 | be: 0.200, 0.000 | the aligner (1); both lie on sound (1) |
| `D1.12` | 7 | 4 | it: 0.181, 0.000 | the aligner (1); both lie on sound (3) |
| `D1.13` | 5 | 4 | months: 1.403, 1.180 | the aligner (1); both lie on sound (3) |
| `D1.14` | 3 | 2 | eight: 2.427, 2.240 | both lie on sound (2) |
| `D1.79` | 10 | 6 | is: 0.603, 0.340 | the aligner (1); both lie on sound (5) |
| `D1.80` | 11 | 6 | stuff: 0.921, 0.760 | the aligner (1); both lie on sound (5) |
| `D1.81` | 4 | 4 | never: 1.105, 0.760 | both lie on sound (4) |
| `D2.01` | 13 | 4 | nine: 2.817, 2.640 | both lie on sound (4) |
| `D2.02` | 3 | 3 | here: 1.986, 1.280 | the aligner (1); both lie on sound (2) |
| `D2.03` | 19 | 8 | and: 1.887, 1.440 | both lie on sound (8) |
| `D2.04` | 3 | 2 | for: 0.647, 0.460 | both lie on sound (2) |
| `D2.05` | 14 | 4 | about: 2.893, 2.700 | both lie on sound (4) |
| `D2.06` | 12 | 8 | because: 2.605, 2.340 | the aligner (1); both lie on sound (7) |
| `D2.07` | 8 | 2 | to: 1.731, 1.460 | both lie on sound (2) |
| `D2.08` | 3 | 1 | whyd: 0.224, 0.000 | the aligner (1) |
| `D2.09` | 13 | 6 | air: 2.429, 2.280 | the aligner (1); both lie on sound (5) |
| `D2.10` | 1 | 1 | allergies: 2.494, 2.740 | both lie on sound (1) |
| `D2.12` | 9 | 2 | i: 0.242, 0.000 | the aligner (1); both lie on sound (1) |
| `D2.70` | 15 | 6 | of: 4.545, 4.300 | both lie on sound (5); the aligner (1) |
| `D2.71` | 5 | 3 | you: 0.783, 0.000 | the aligner (1); both lie on sound (2) |
| `D2.72` | 10 | 4 | in: 2.071, 1.580 | the aligner (1); both lie on sound (3) |
| `D2.73` | 4 | 1 | and: 0.343, 0.000 | both lie on sound (1) |
| `D2.74` | 8 | 4 | ten: 2.067, 2.220 | the aligner (1); both lie on sound (3) |
| `D2.75` | 13 | 4 | on: 3.989, 3.660 | both lie on sound (4) |
| `D2.76` | 1 | 1 | no: 0.222, 0.000 | both lie on sound (1) |
| `D2.77` | 7 | 5 | over: 1.725, 1.480 | both lie on sound (3); the aligner (2) |
| `D2.78` | 3 | 3 | the: 0.784, 0.000 | the aligner (1); both lie on sound (2) |
| `D2.79` | 20 | 6 | hat: 0.942, 0.720 | both lie on sound (6) |
| `D2.80` | 6 | 3 | on: 1.031, 0.700 | both lie on sound (3) |
| `D2.81` | 5 | 2 | told: 0.468, 0.320 | both lie on sound (2) |
| `D2.82` | 4 | 2 | polite: 0.805, 0.660 | both lie on sound (2) |
| `D2.83` | 5 | 2 | did: 1.471, 1.080 | both lie on sound (2) |
| `D2.84` | 5 | 2 | had: 1.626, 1.460 | both lie on sound (2) |

## Proof (d): the first word against the first sound

On the 61 lines that ask for no wordless sound before their first word (`sound_lead` empty in `script/lines.json`) and whose words the tool placed, the first word should start where the file starts to sound. The first word's start minus the first sounding slice:

- The service's letters as they came: 61 words: median 0.030 s, mean -0.004 s, spread (standard deviation) 0.265 s, 9 in 10 within 0.404 s, largest 0.897 s, 29 of 61 within 0.1 s.
- The forced aligner: 61 words: median 0.090 s, mean 0.097 s, spread (standard deviation) 0.077 s, 9 in 10 within 0.210 s, largest 0.396 s, 38 of 61 within 0.1 s.
- Speech-to-text: 61 words: median -0.030 s, mean -0.030 s, spread (standard deviation) 0.017 s, 9 in 10 within 0.030 s, largest 0.150 s, 60 of 61 within 0.1 s.

Decision B48 (the lead, Dec 2, 2026, 4:41 AM MT): the first word's start is NOT mended. It is UNKNOWN whether the sound before the word is breath or the word. The tool's starts ship as measured; the file's first and last sounding slice ship beside the word times (`timing.sound.from`, `timing.sound.to`), and each row's gap as `timing.firstWordAfterSound`.

Rows that ship with a first word more than 0.1 s after the file's first sound, named for Review stop 2 (not failed, not made again): 31.

| Row | Piece | First word | Its start (s) | The file sounds from (s) | Apart (s) | Timing by | The row asks for a wordless sound first |
|---|---|---|---|---|---|---|---|
| `A1.02` | hand | Ante | 0.142 | 0.040 | 0.102 | the forced aligner | no |
| `A5.16` | hand | Gimme | 0.241 | 0.030 | 0.211 | the forced aligner | no |
| `A5.33` | hand | Bets | 0.242 | 0.030 | 0.212 | the forced aligner | no |
| `A6.22` | hand | Let's | 0.221 | 0.030 | 0.191 | the forced aligner | no |
| `A6.38` | hand | I'll | 0.141 | 0.030 | 0.111 | the forced aligner | no |
| `A6.66` | hand | Damn, | 0.923 | 0.030 | 0.893 | the forced aligner | yes: groans |
| `A6.79` | hand | Aw, | 1.224 | 0.030 | 1.194 | the forced aligner | yes: groans |
| `A7.09` | hand | Vince, | 0.843 | 0.030 | 0.813 | the forced aligner | yes: sighs |
| `C6.21` | peanut | Heh. | 2.170 | 0.030 | 2.140 | the service's letter times as they came | yes: chuckles |
| `C6.24` | peanut | No | 0.140 | 0.030 | 0.110 | the service's letter times as they came | no |
| `C14.02` | head | Nobody | 1.504 | 0.030 | 1.474 | the forced aligner | yes: inhales sharply |
| `C14.03` | head | Lou | 0.170 | 0.030 | 0.140 | the service's letter times as they came | no |
| `C14.04` | head | Florida. | 0.161 | 0.030 | 0.131 | the forced aligner | no |
| `D1.01` | debt | Vince, | 0.240 | 0.030 | 0.210 | the forced aligner | no |
| `D1.02` | debt | Sixty. | 0.164 | 0.030 | 0.134 | the forced aligner | no |
| `D1.03` | debt | Sixty, | 0.141 | 0.030 | 0.111 | the forced aligner | no |
| `D1.04` | debt | I | 0.161 | 0.030 | 0.131 | the forced aligner | no |
| `D1.11` | mustache | Be | 0.200 | 0.030 | 0.170 | the forced aligner | no |
| `D1.14` | mustache | Take | 2.026 | 0.030 | 1.996 | the forced aligner | yes: laughing |
| `D1.81` | bottle | And | 0.141 | 0.020 | 0.121 | the forced aligner | no |
| `D2.02` | weather | Oh, | 1.685 | 0.030 | 1.655 | the forced aligner | yes: groans |
| `D2.08` | weather | Why'd | 0.224 | 0.030 | 0.194 | the forced aligner | no |
| `D2.10` | weather | Allergies! | 2.494 | 0.020 | 2.474 | the forced aligner | yes: laughs |
| `D2.12` | weather | I | 0.242 | 0.030 | 0.212 | the forced aligner | no |
| `D2.71` | pride | You | 0.783 | 0.030 | 0.753 | the forced aligner | yes: snorts |
| `D2.73` | pride | And | 0.343 | 0.020 | 0.323 | the forced aligner | no |
| `D2.76` | pride | No. | 0.222 | 0.000 | 0.222 | the forced aligner | no |
| `D2.78` | pride | The | 0.784 | 0.030 | 0.754 | the forced aligner | yes: giggles |
| `D2.80` | pride | I | 0.121 | 0.020 | 0.101 | the forced aligner | no |
| `D2.82` | pride | I | 0.121 | 0.020 | 0.101 | the forced aligner | no |
| `D2.83` | pride | Did | 1.471 | 0.030 | 1.441 | the forced aligner | yes: giggles |

## Two numbers of the sound's owner (Decision B48 lets them stand)

- `toolScoreMin` 0.1: the tool's own score for a word runs from 0 to 1; under 0.1 its answer for the row is not used and the row is named. MEASURED on the 72 lines: 2 of 423 words score under it (0.021, 0.048); the next lowest is 0.136.
- An edge of a tool's word that lies outside the file's sounding stretch by no more than the tolerance is moved to the stretch's edge: the sound is MEASURED, the tool counts in slices of 0.02 s. Words moved so: 4 (`A6.48` "table." end 2.009 to 1.970 s; `A9.16` "good?" end 1.978 to 1.970 s; `D2.75` "Then" start 0.020 to 0.030 s; `D2.75` "it." end 4.170 to 4.150 s). Farther out, the row is named.

## Rows timed again

| Row | Piece | Why | Largest move of a word's start (word: as it came, the tool; by) | Largest move of a word's end | Words outside the sound as it came |
|---|---|---|---|---|---|
| `A1.02` | hand | as it came 1 word lay outside the file's sound | Ante: 0.000, 0.142 (0.142) | gentlemen.: 0.960, 1.015 (0.055) | Ante |
| `A2.01` | hand | as it came a word lay more than 0.1 s from where the tool finds it | Five-card: 0.267, 0.061 (0.206) | wild.: 2.040, 1.957 (0.083) | none |
| `A5.01` | hand | as it came a word lay more than 0.1 s from where the tool finds it | Cards,: 0.480, 0.041 (0.439) | Cards,: 0.520, 0.426 (0.094) | none |
| `A5.16` | hand | as it came a word lay more than 0.1 s from where the tool finds it | three: 0.660, 0.684 (0.024) | three: 1.220, 1.006 (0.214) | none |
| `A5.20` | hand | as it came a word lay more than 0.1 s from where the tool finds it | Dealer: 0.358, 0.081 (0.277) | Dealer: 0.380, 0.405 (0.025) | none |
| `A5.33` | hand | as it came a word lay more than 0.1 s from where the tool finds it | twenty: 0.790, 0.684 (0.106) | now.: 1.350, 1.248 (0.102) | none |
| `A6.11` | hand | as it came a word lay more than 0.1 s from where the tool finds it | trap: 1.413, 1.268 (0.145) | a: 1.307, 1.188 (0.119) | none |
| `A6.22` | hand | as it came a word lay more than 0.1 s from where the tool finds it | find: 0.610, 0.503 (0.107) | Let's: 0.450, 0.403 (0.047) | none |
| `A6.38` | hand | as it came a word lay more than 0.1 s from where the tool finds it | to: 0.570, 0.604 (0.034) | look.: 1.050, 0.926 (0.124) | none |
| `A6.43` | hand | as it came a word lay more than 0.1 s from where the tool finds it | it.: 1.760, 1.877 (0.117) | I: 1.120, 1.049 (0.071) | none |
| `A6.48` | hand | as it came a word lay more than 0.1 s from where the tool finds it | Raise,: 0.434, 0.100 (0.334) | Raise,: 0.530, 0.422 (0.108) | none |
| `A6.66` | hand | as it came a word lay more than 0.1 s from where the tool finds it | Damn,: 0.910, 0.923 (0.013) | Damn,: 1.390, 1.285 (0.105) | none |
| `A6.79` | hand | as it came a word lay more than 0.1 s from where the tool finds it | on: 1.930, 2.146 (0.216) | out.: 3.210, 3.049 (0.161) | none |
| `A7.09` | hand | as it came a word lay more than 0.1 s from where the tool finds it | again.: 1.650, 1.727 (0.077) | Vince,: 1.330, 1.165 (0.165) | none |
| `A9.16` | hand | as it came 1 word lay outside the file's sound | Is: 1.120, 1.211 (0.091) | pair.: 0.640, 0.545 (0.095) | Two |
| `A10.41` | hand | as it came a word lay more than 0.1 s from where the tool finds it | was: 2.210, 2.147 (0.063) | Damn!: 0.650, 0.461 (0.189) | none |
| `C6.19` | peanut | as it came 1 word lay outside the file's sound | got: 1.440, 1.370 (0.070) | glass!: 2.960, 2.558 (0.402) | glass! |
| `C6.20` | peanut | as it came 1 word lay outside the file's sound | is: 0.490, 0.601 (0.111) | peanut.: 4.410, 4.130 (0.280) | peanut. |
| `C6.22` | peanut | as it came 1 word lay outside the file's sound | laugh?: 1.080, 1.033 (0.047) | laugh?: 1.720, 1.377 (0.343) | laugh? |
| `C6.23` | peanut | as it came 1 word lay outside the file's sound | down!: 2.380, 2.044 (0.336) | down!: 2.740, 2.545 (0.195) | down! |
| `C14.01` | head | as it came 1 word lay outside the file's sound | friend: 1.650, 1.482 (0.168) | head.: 3.050, 2.865 (0.185) | head. |
| `C14.02` | head | as it came 1 word lay outside the file's sound | Nobody: 1.700, 1.504 (0.196) | pal!: 3.700, 3.350 (0.350) | pal! |
| `C14.04` | head | as it came a word lay more than 0.1 s from where the tool finds it | Florida.: 0.710, 0.161 (0.549) | Florida.: 0.870, 0.868 (0.002) | none |
| `D1.01` | debt | as it came 1 word lay outside the file's sound | about: 1.010, 1.102 (0.092) | you.: 3.170, 2.865 (0.305) | you. |
| `D1.02` | debt | as it came 1 word lay outside the file's sound | Sixty.: 0.467, 0.164 (0.303) | Sixty.: 1.000, 0.656 (0.344) | Sixty. |
| `D1.03` | debt | as it came 1 word lay outside the file's sound | Sixty,: 0.336, 0.141 (0.195) | it.: 2.190, 2.054 (0.136) | it. |
| `D1.04` | debt | as it came 1 word lay outside the file's sound | watching: 1.370, 1.265 (0.105) | it.: 2.530, 2.350 (0.180) | it. |
| `D1.11` | mustache | as it came a word lay more than 0.1 s from where the tool finds it | working,: 2.440, 2.304 (0.136) | honest,: 0.800, 0.741 (0.059) | none |
| `D1.14` | mustache | as it came a word lay more than 0.1 s from where the tool finds it | eight: 2.070, 2.427 (0.357) | eight: 2.230, 2.568 (0.338) | none |
| `D1.79` | bottle | as it came a word lay more than 0.1 s from where the tool finds it | is: 0.520, 0.603 (0.083) | This: 0.440, 0.322 (0.118) | none |
| `D1.80` | bottle | as it came 2 words lay outside the file's sound | It's: 0.000, 0.160 (0.160) | bottle.: 3.840, 3.546 (0.294) | It's bottle. |
| `D1.81` | bottle | as it came a word lay more than 0.1 s from where the tool finds it | And: 0.020, 0.141 (0.121) | knows.: 2.020, 1.888 (0.132) | none |
| `D1.82` | bottle | as it came a word lay more than 0.1 s from where the tool finds it | didn't: 0.340, 0.427 (0.087) | didn't: 0.500, 0.630 (0.130) | none |
| `D2.02` | weather | as it came 1 word lay outside the file's sound | Oh,: 1.250, 1.685 (0.435) | here: 2.050, 2.247 (0.197) | go. |
| `D2.03` | weather | as it came 2 words lay outside the file's sound | weeks.: 0.920, 1.204 (0.284) | True: -0.040, 0.261 (0.301) | True me. |
| `D2.04` | weather | as it came 2 words lay outside the file's sound | for: 0.400, 0.647 (0.247) | for: 0.480, 0.749 (0.269) | A signal |
| `D2.05` | weather | as it came 1 word lay outside the file's sound | about: 2.620, 2.893 (0.273) | thinking: 2.540, 2.832 (0.292) | Like |
| `D2.06` | weather | as it came 1 word lay outside the file's sound | at: 1.351, 1.623 (0.272) | pointed: 1.271, 1.523 (0.252) | Kid, |
| `D2.07` | weather | as it came 1 word lay outside the file's sound | think.: 1.672, 1.892 (0.220) | to: 1.592, 1.811 (0.219) | That's |
| `D2.08` | weather | as it came 2 words lay outside the file's sound | end?: 0.452, 0.713 (0.261) | Why'd: 0.212, 0.469 (0.257) | Why'd end? |
| `D2.09` | weather | as it came 1 word lay outside the file's sound | allergies.: 3.343, 3.653 (0.310) | said: 3.023, 3.312 (0.289) | She |
| `D2.10` | weather | as it came a word lay more than 0.1 s from where the tool finds it | Allergies!: 2.133, 2.494 (0.361) | Allergies!: 3.173, 3.238 (0.065) | none |
| `D2.11` | weather | as it came 2 words lay outside the file's sound | an: -0.107, 0.388 (0.495) | You're: -0.187, 0.326 (0.513) | You're an |
| `D2.12` | weather | as it came 2 words lay outside the file's sound | on: 0.253, 0.766 (0.513) | I'll: 1.133, 1.653 (0.520) | I got |
| `D2.70` | pride | as it came a word lay more than 0.1 s from where the tool finds it | horse?: 1.410, 1.261 (0.149) | I: 3.743, 3.664 (0.079) | none |
| `D2.71` | pride | as it came 1 word lay outside the file's sound | yourself?: 1.800, 1.727 (0.073) | yourself?: 2.560, 2.209 (0.351) | yourself? |
| `D2.72` | pride | as it came a word lay more than 0.1 s from where the tool finds it | practice.: 3.290, 3.036 (0.254) | saw: 1.650, 1.548 (0.102) | none |
| `D2.73` | pride | as it came a word lay more than 0.1 s from where the tool finds it | And: 0.160, 0.343 (0.183) | And: 0.560, 0.465 (0.095) | none |
| `D2.74` | pride | as it came 1 word lay outside the file's sound | he's: 0.641, 0.983 (0.342) | out: 1.041, 1.365 (0.324) | First |
| `D2.75` | pride | as it came 2 words lay outside the file's sound | on: 3.581, 3.989 (0.408) | flowers: 3.501, 3.829 (0.328) | Then he |
| `D2.76` | pride | as it came 1 word lay outside the file's sound | No.: -0.269, 0.222 (0.491) | No.: 0.531, 0.485 (0.046) | No. |
| `D2.77` | pride | as it came 2 words lay outside the file's sound | Eats: 2.041, 2.628 (0.587) | the: 2.441, 2.989 (0.548) | He stops. |
| `D2.78` | pride | as it came a word lay more than 0.1 s from where the tool finds it | whole: 0.471, 1.005 (0.534) | whole: 0.711, 1.266 (0.555) | none |
| `D2.79` | pride | as it came 2 words lay outside the file's sound | one.: 2.323, 2.945 (0.622) | had: 1.363, 1.964 (0.601) | The whole |
| `D2.80` | pride | as it came 2 words lay outside the file's sound | on: 0.423, 1.031 (0.608) | fifty: 0.343, 0.930 (0.587) | I had |
| `D2.81` | pride | as it came 5 words lay outside the file's sound | me: -0.237, 0.711 (0.948) | told: -0.317, 0.650 (0.967) | You never told me that. |
| `D2.82` | pride | as it came 4 words lay outside the file's sound | polite.: -0.167, 0.805 (0.972) | being: -0.247, 0.685 (0.932) | I was being polite. |
| `D2.83` | pride | as it came a word lay more than 0.1 s from where the tool finds it | race?: 1.263, 2.236 (0.973) | the: 1.183, 2.176 (0.993) | none |
| `D2.84` | pride | as it came 1 word lay outside the file's sound | Everybody: 0.223, 1.205 (0.982) | gone: 1.023, 1.988 (0.965) | Eventually. |

## Every row

| Row | Piece | Passed | State | Timing by | Words | Sound (s) | First word after the first sound (s) |
|---|---|---|---|---|---|---|---|
| `A1.02` | hand | yes | timed again | the forced aligner | 3 | 0.040 to 1.090 | 0.102 |
| `A2.01` | hand | yes | timed again | the forced aligner | 4 | 0.030 to 2.060 | 0.031 |
| `A3.07` | hand | yes | within the tolerance as it came | the service's letter times as they came | 3 | 0.030 to 0.810 | 0.000 |
| `A5.01` | hand | yes | timed again | the forced aligner | 3 | 0.030 to 1.220 | 0.011 |
| `A5.07` | hand | NO | not timed: the tool could not place the words | the service's letter times as they came | 1 | 0.150 to 0.720 | 0.080 |
| `A5.16` | hand | yes | timed again | the forced aligner | 5 | 0.030 to 3.430 | 0.211 |
| `A5.20` | hand | yes | timed again | the forced aligner | 3 | 0.030 to 1.200 | 0.051 |
| `A5.27` | hand | yes | within the tolerance as it came | the service's letter times as they came | 5 | 0.030 to 1.040 | 0.020 |
| `A5.33` | hand | yes | timed again | the forced aligner | 4 | 0.030 to 1.350 | 0.212 |
| `A6.11` | hand | yes | timed again | the forced aligner | 9 | 0.020 to 2.880 | 0.081 |
| `A6.22` | hand | yes | timed again | the forced aligner | 3 | 0.030 to 1.270 | 0.191 |
| `A6.27` | hand | yes | within the tolerance as it came | the service's letter times as they came | 6 | 0.020 to 2.140 | 0.060 |
| `A6.34` | hand | yes | within the tolerance as it came | the service's letter times as they came | 1 | 0.030 to 0.580 | 0.030 |
| `A6.38` | hand | yes | timed again | the forced aligner | 4 | 0.030 to 1.190 | 0.111 |
| `A6.43` | hand | yes | timed again | the forced aligner | 5 | 0.020 to 2.070 | 0.061 |
| `A6.48` | hand | yes | timed again | the forced aligner | 4 | 0.030 to 1.970 | 0.070 |
| `A6.66` | hand | yes | timed again | the forced aligner | 2 | 0.030 to 2.430 | 0.893 |
| `A6.79` | hand | yes | timed again | the forced aligner | 4 | 0.030 to 3.300 | 1.194 |
| `A7.01` | hand | yes | within the tolerance as it came | the service's letter times as they came | 2 | 0.030 to 0.620 | 0.100 |
| `A7.09` | hand | yes | timed again | the forced aligner | 2 | 0.030 to 2.380 | 0.813 |
| `A9.16` | hand | yes | timed again | the forced aligner | 5 | 0.030 to 1.970 | 0.031 |
| `A10.18` | hand | yes | within the tolerance as it came | the service's letter times as they came | 5 | 0.030 to 1.720 | 0.030 |
| `A10.41` | hand | yes | timed again | the forced aligner | 4 | 0.030 to 3.210 | 0.010 |
| `C6.19` | peanut | yes | timed again | the forced aligner | 9 | 0.030 to 2.700 | 0.071 |
| `C6.20` | peanut | yes | timed again | the forced aligner | 10 | 0.030 to 4.130 | 0.090 |
| `C6.21` | peanut | NO | not timed: the tool could not place the words | the service's letter times as they came | 1 | 0.030 to 2.420 | 2.140 |
| `C6.22` | peanut | yes | timed again | the forced aligner | 4 | 0.030 to 1.560 | 0.031 |
| `C6.23` | peanut | yes | timed again | the forced aligner | 6 | 0.030 to 2.580 | 0.090 |
| `C6.24` | peanut | yes | within the tolerance as it came | the service's letter times as they came | 3 | 0.030 to 0.850 | 0.110 |
| `C14.01` | head | yes | timed again | the forced aligner | 6 | 0.030 to 2.920 | 0.050 |
| `C14.02` | head | yes | timed again | the forced aligner | 5 | 0.030 to 3.350 | 1.474 |
| `C14.03` | head | yes | within the tolerance as it came | the service's letter times as they came | 4 | 0.030 to 1.440 | 0.140 |
| `C14.04` | head | yes | timed again | the forced aligner | 1 | 0.030 to 1.010 | 0.131 |
| `D1.01` | debt | yes | timed again | the forced aligner | 7 | 0.030 to 2.930 | 0.210 |
| `D1.02` | debt | yes | timed again | the forced aligner | 1 | 0.030 to 0.760 | 0.134 |
| `D1.03` | debt | yes | timed again | the forced aligner | 6 | 0.030 to 2.100 | 0.111 |
| `D1.04` | debt | yes | timed again | the forced aligner | 7 | 0.030 to 2.370 | 0.131 |
| `D1.11` | mustache | yes | timed again | the forced aligner | 7 | 0.030 to 3.030 | 0.170 |
| `D1.12` | mustache | yes | within the tolerance as it came | the service's letter times as they came | 7 | 0.030 to 2.080 | 0.060 |
| `D1.13` | mustache | NO | not timed: the tool could not place the words | the service's letter times as they came | 5 | 0.030 to 2.100 | 0.040 |
| `D1.14` | mustache | yes | timed again | the forced aligner | 3 | 0.030 to 3.270 | 1.996 |
| `D1.79` | bottle | yes | timed again | the forced aligner | 10 | 0.030 to 3.340 | 0.071 |
| `D1.80` | bottle | yes | timed again | the forced aligner | 11 | 0.060 to 3.600 | 0.100 |
| `D1.81` | bottle | yes | timed again | the forced aligner | 4 | 0.020 to 2.180 | 0.121 |
| `D1.82` | bottle | yes | timed again | the forced aligner | 5 | 0.030 to 1.070 | 0.072 |
| `D1.r01` | debt | yes | no words | nothing to time | 0 | 0.030 to 1.150 | n/a |
| `D1.r03` | mustache | yes | no words | nothing to time | 0 | 0.030 to 2.160 | n/a |
| `D2.01` | weather | yes | within the tolerance as it came | the service's letter times as they came | 13 | 0.030 to 3.220 | 0.010 |
| `D2.02` | weather | yes | timed again | the forced aligner | 4 | 0.030 to 2.970 | 1.655 |
| `D2.03` | weather | yes | timed again | the forced aligner | 19 | 0.030 to 5.610 | 0.030 |
| `D2.04` | weather | yes | timed again | the forced aligner | 4 | 0.030 to 1.180 | 0.051 |
| `D2.05` | weather | yes | timed again | the forced aligner | 14 | 0.030 to 3.340 | 0.030 |
| `D2.06` | weather | yes | timed again | the forced aligner | 12 | 0.030 to 4.910 | 0.050 |
| `D2.07` | weather | yes | timed again | the forced aligner | 8 | 0.000 to 2.320 | 0.040 |
| `D2.08` | weather | yes | timed again | the forced aligner | 3 | 0.030 to 0.960 | 0.194 |
| `D2.09` | weather | yes | timed again | the forced aligner | 13 | 0.030 to 4.190 | 0.090 |
| `D2.10` | weather | yes | timed again | the forced aligner | 1 | 0.020 to 3.450 | 2.474 |
| `D2.11` | weather | yes | timed again | the forced aligner | 3 | 0.030 to 0.930 | 0.052 |
| `D2.12` | weather | yes | timed again | the forced aligner | 9 | 0.030 to 2.430 | 0.212 |
| `D2.70` | pride | yes | timed again | the forced aligner | 15 | 0.020 to 4.780 | 0.060 |
| `D2.71` | pride | yes | timed again | the forced aligner | 5 | 0.030 to 2.410 | 0.753 |
| `D2.72` | pride | yes | timed again | the forced aligner | 10 | 0.030 to 3.620 | 0.091 |
| `D2.73` | pride | yes | timed again | the forced aligner | 4 | 0.020 to 1.440 | 0.323 |
| `D2.74` | pride | yes | timed again | the forced aligner | 8 | 0.030 to 2.810 | 0.090 |
| `D2.75` | pride | yes | timed again | the forced aligner | 13 | 0.030 to 4.150 | 0.000 |
| `D2.76` | pride | yes | timed again | the forced aligner | 1 | 0.000 to 0.930 | 0.222 |
| `D2.77` | pride | yes | timed again | the forced aligner | 7 | 0.020 to 3.350 | 0.040 |
| `D2.78` | pride | yes | timed again | the forced aligner | 3 | 0.030 to 1.830 | 0.754 |
| `D2.79` | pride | yes | timed again | the forced aligner | 20 | 0.030 to 5.490 | 0.050 |
| `D2.80` | pride | yes | timed again | the forced aligner | 6 | 0.020 to 1.830 | 0.101 |
| `D2.81` | pride | yes | timed again | the forced aligner | 5 | 0.020 to 1.140 | 0.021 |
| `D2.82` | pride | yes | timed again | the forced aligner | 4 | 0.020 to 1.360 | 0.101 |
| `D2.83` | pride | yes | timed again | the forced aligner | 5 | 0.030 to 2.660 | 1.441 |
| `D2.84` | pride | yes | timed again | the forced aligner | 5 | 0.030 to 2.390 | 0.050 |
| `D2.r01` | weather | yes | no words | nothing to time | 0 | 0.000 to 1.700 | n/a |
| `D2.r04` | pride | yes | no words | nothing to time | 0 | 0.000 to 0.740 | n/a |
