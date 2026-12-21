# B16936 — measured first bursts on the B16913 sample

The four-tick same-speaker guard removes **one** fragment and loses **no** complete first burst or file on these matched starts. It does not restore attacks. A short reservation cannot make a 530 ms burst end before an announcement already due in 200 ms.

## What was compared

Base f36d9ad649a2b5c3dc7c4bc468841650cee97d4b includes 504e60e. Baseline player clocks, mouth probes and independent MP3/Opus partial-burst energy are from tests/B16913 at 3d7f12dbf5785e529d809c4a0cb6c73166dd8c80. The source did not log queue due ticks. We replayed just the game with stock list (635 timed lines, 597 word rows kept, vs private 647 and 597), canonical silent acts and original physical inputs. No audio re-export, test approval, alternate identity, or second playback. The guarded column is a same-event reclassification with the actual production speechReserved predicate, not a new recording or an estimate from retrospective speaker names.

The ten runs reached the original tick counts: first/second/third/fourth 32000 each, die 650, lighter 950, later1/3/5/7 96455/96425/94295/69679. Total 486454. Matched all 169 starts by group, tick, identity, owner, act clock, action, until, busy, hand, stage, phase, pending move, coming, setOff, filler and absence of occupancy. Both impacts had a real hit. All non-EOF stop reasons matched. All 13 refused offers matched their onset clocks too (4 F1.10, 4 F1.09, 3 F1.43, 2 F1.36); none newly vetoed. These are not counted as starts. There was no second candidate at the vetoed onset or during its removed lifetime. The 12 original identities were the only candidates. F1.41 is a negative control: 39 eligible visual clocks observed at pot edges, no baseline audio, no comparison to an alternate cut.

## Nonzero and complete outcomes

Counts are original → guarded, or one number where identical. Starts had positive frames. Signal means some first-burst energy in both decodes (including release), not merely a pre-burst peak. Whole means the stop-free part reaches the first burst's last sample, not just a tail crossing it. EOF means the complete file. Releases are 240-frame tails at a replacement voice. Mouth counts require both smooth and stepped additions before cancellation. Offsets are ticks from player onset to the first positive shape delta in the original probes, when observed; the last column is the first sidecar burst in ms.

| ID | Starts | Signal | Whole | EOF | Releases | Mouth | Smooth / stepped | Burst ms |
|---|---:|---:|---:|---:|---:|---:|---|---|
| F1.07 | 2 | 2 | 0 | 0 | 2 | 2 | 8 / 8 | 60–560 |
| F1.09 | 7 | 7 | 0 | 0 | 7 | 7 | 12 / 12 | 130–920 |
| F1.10 | 69 | 69 | 13 | 5 | 64 | 69 | 3 / 4 | 40–530 |
| F1.11 | 15→14 | 15→14 | 9 | 9 | 6→5 | 14 | 3 / 4 | 40–580 |
| F1.12 | 25 | 25 | 15 | 0 | 9 | 25 | 16 / 16 | 100–1020 |
| F1.14 | 15 | 15 | 7 | 0 | 4 | 12 | 11 / 12 | 60–950 |
| F1.36 | 2 | 2 | 1 | 1 | 1 | 2 | 30 / 28 | 120–1060 |
| F1.37 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| F1.38 | 1 | 0 | 0 | 0 | 1 | 0 | — | 100–740 |
| F1.41 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| F1.42 | 2 | 2 | 2 | 0 | 2 | 2 | 9 / 7 | 50–320 |
| F1.43 | 31 | 31 | 12 | 11 | 18 | 30 | 5 / 4 | 30–430 |
| F1.46 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| Total | 169→168 | 168→167 | 59 | 26 | 114→113 | 163 | | |

All 59 whole first bursts had both measured openings inside the burst, not necessarily at its leading edge. The B16913 probe uses mouthPucker for F1.38 and jawOpen elsewhere. These are shape deltas, not perceptual sync or proof of store installation. F1.42 used raw hits 296/579, starts 297/580, stops 331/610. The original harness explicitly loaded pulse aliases; those successes do not resolve the independent raw/levelled identity issue in a face store. No headset audibility or delivery claim.

## What interrupted them

- Seed 1987, first, Sal F1.11 at 17232: coming empty, B1.09 already due 17234 and published 17235. Only 50 ms plus 5 ms remained, 0.102% / 0.107% first-burst energy (Opus / MP3), no observed mouth addition. This alone was suppressed.
- Each release occurred at the replacement draw, one tick after the line's simulation stamp. On the virtual source clock the old feed overlapped that draw for 5 ms only: 79→78 same-owner, 35→35 different-owner releases. No assertion of decoded speech above a threshold during those 5 ms or of room-tail silence. The other 55 outcomes were 26 EOF and 29 hard clock stops.
- Incomplete bursts: 75→74 same-owner interruptions, 26 other-owner, 9 clock changes. No mouth addition survived on F1.14 at 8924/8272/55556, F1.43 at 21758 or F1.38 at 35953. The last, seed 1, had no queued warning and fell to F1.02 at +3 ticks; even its tail ended before 100 ms. It is not a successful whistle.
- F1.10 accounts for 56 of the 109 remaining fragments. Room was 12 ticks (26), 13 (1), 15 (27), 17 (1), 18 (1); 32 ticks needed. A9.07 alone replaced 37. The 13 whole cases had 45 ticks (8) or EOF (5). F1.12 often has 72 ticks of act, enough for its first burst but shorter than its 1.31 s file. F1.37 lost the slot to F1.09 at later1 13454, itself refused; a different winner is not proof of a playable gap. No F1.46 start was recorded.

## Separate candidate rule, not implemented in production

The smallest tested filter is to compare the concrete same-owner first spoken queue entry's due draw with a verified cut's first-burst end at onset. Keep the four-tick floor; for this sample all coming lists were empty. Use integer samples: reject only when (due + 1 − T) × 800 < endFrame at 60 Hz / 48 kHz. An exact end is safe. No future speech lookup, rescheduling, later retry, new randomness, or change to the visible silent act. A new implementation would need digest-bound burst metadata and consistent live/recorded enforcement; due is not a guarantee speech ultimately starts.

| Same-event comparison | Remaining starts | Signal | Whole | EOF | Extra fragments removed vs guard |
|---|---:|---:|---:|---:|---:|
| Actual four-tick guard | 168 | 167 | 59 | 26 | 0 |
| Same speaker, inside burst | 95 | 94 | 59 | 26 | 73 |
| Any speaker, inside burst | 78 | 77 | 59 | 26 | 90 |

Narrowest pilot: F1.10 only, 56 fewer fragments and all 13 intact starts retained here. Extending across speakers removes 17 more F1.43 fragments than the same-speaker variant. Not a blanket veto: distant reservations can still fit. The any-speaker screen still leaves 19 incomplete bursts. This is selection, not recovery. Starting earlier than the witnessed trigger, altering the cut or replaying it late would not preserve the requested identity and clock. No safe extra intact start is established by this sample.

## Reproduce

The tracked evidence supports the inexpensive join alone. The immutable B16913 commit must be available locally. Only rerun the game if fresh queue evidence is necessary.

```sh
git fetch --depth=1 --filter=blob:none origin agent/natural-b16913
node tests/B16936/compare.mjs
# Optional collection, not needed for the join:
mkdir -p out/work/B16936
node --import tsx tests/B16936/replay.mjs
node tests/B16936/compare.mjs --collect
```

Dec 21 2026, MT: setup 12:10:14–12:10:54 (5 min estimate / 10 cap); collection and join 12:10:54–12:15:26 (8 / 16), engine 12:11:06–12:15:25; verification 12:15:35–12:15:59 (3 / 6). No paid calls, approval changes, alternate media or repeated game runs.
