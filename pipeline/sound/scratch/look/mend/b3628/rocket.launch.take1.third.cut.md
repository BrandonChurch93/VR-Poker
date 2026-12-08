# rocket.launch, third take: A CUT, in the scratch only (the lead's B3628 (2)). Nothing here ships.

Written Dec 8, 2026, 6:19 AM MT by `sound_owner_ninth`. Labels: MEASURED (run and read by this owner), STATED, UNKNOWN. Nobody in the build can hear: how the take or the cut sounds is UNKNOWN.

## What this is

- THIS IS A CUT, not a take as it was bought. It is made from `audio/sfx/source/rocket.launch.take1.third.wav` (sha256 `8d718036776d0eb15ad1d2d1cb6c46acf87e55ffae55f5beee81dc4341645c0a`; the one third take, bought Dec 8, 2026, 5:53:46 AM MT, 33 credits; held by B3628). No credits were spent on the cut. No fourth buy.
- HOW IT IS CUT (MEASURED, by comparing every sample of the cut with the take; `makecut.py` makes it again and differs from the file by at most 1 step of 32,768 in any sample, 0 samples by more): the take's samples from 0 to 1.675 s, then the take's samples from 2.255 s to its end at 3.000 s. The 0.580 s between are removed: all of it lies inside the take's silence from 1.60 to 2.33 s. A straight fade down to nothing over the 0.05 s before the join (1.625 to 1.675 s of the take) and a straight fade up from nothing over the 0.05 s after it (2.255 to 2.305 s of the take).
- THE FADE: 0.05 s is `leastFadeArgs()` of `tools/lib/mixer.mjs` (`{ leastFadeSeconds: 0.05 }`, the player's least fade, B3613/B3621). The mixer's own older floor is 0.005 s. Which of the two "the mixer's least fade" means was asked of the lead at 6:09 AM MT; not answered when this was written.
- THE POP moves from 2.33 s to 1.75 s. The last sounding part before it ends at 1.60 s: the pop follows it by 0.15 s.

## The two files

| file | length | sha256 |
| --- | --- | --- |
| `rocket.launch.take1.third.cut.wav` | 2.420 s | `72041078bd30ad10ba6bb1ec1a2a1e2134d613b2a4f054bd4952d38af0cd2177` |
| `rocket.launch.take1.third.cut.padded.wav` | 3.000 s: the cut, then 0.580 s of digital silence (every sample 0) after it | `de69e2bd492c2d254abd7cd5cad92557c6f53b1d32cd8e1f55eec636a4c77708` |

## MEASURED (`measurecut.mjs`; its whole output is `cut-measured.txt`)

| | the take | the cut | the cut, padded |
| --- | --- | --- | --- |
| length against the row's 3 s (allowed off by 0.300 s) | 3.000 s PASS | 2.420 s FAIL (off by 0.580 s) | 3.000 s PASS |
| no clipping | PASS | PASS | PASS |
| not silent (loudest sample of the two channels mixed to one) | -2.2 dB PASS | -2.2 dB PASS | -2.2 dB PASS |
| one sound, no hole, THE RULE AS IT STANDS (0.75 s allowed) | 11 parts, longest silence 0.730 s PASS | 11 parts, 0.160 s PASS | 11 parts, 0.160 s PASS |
| proposed (B): a part counts if it lasts 0.05 s or stands within 30 dB of the peak | 3 parts, 0.980 s FAIL | 0.430 s PASS | 0.430 s PASS |
| proposed (C): 0.02 s or within 30 dB | 6 parts, 0.940 s FAIL | 0.360 s PASS | 0.360 s PASS |
| proposed (A): 0.02 s or within 39 dB | 8 parts, 0.940 s FAIL | 0.360 s PASS | 0.360 s PASS |
| loudness, true peak (ffmpeg) | -16.9 LUFS, -1.2 dB | -16.9 LUFS, -1.2 dB | -16.9 LUFS, -1.2 dB |

- The proposed rules are proposals only: none is committed, none is ruled (B3628 (1): "no commit before my word").
- Between 0.76 s and the pop, no sample of the take or of the cut stands nearer than 32.8 dB to the peak. The row asks for a whistle that rises to a pop. Whether a whistle is heard between the first part and the pop: UNKNOWN.
- The cut alone fails the kit's check of length; the padded file passes every kit check as the checks stand. Padding with silence after the pop is this owner's doing to read that check, not a ruling.

## What happens to it

- It ships only by the lead's word after these numbers (B3628 (2)), and then it goes first on Brandon's list to listen to. Until then: `rocket.launch` stays NOT MET by name; the game treats the row as a stand-in; the manifest keeps nothing of the row.
