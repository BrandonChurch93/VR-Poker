# B15903 · Direct shop alternate measurements

Private review only. Do not unmask every alternate as a release default on these numbers. First resolve the two level/timing outliers and the differing coin actions below. No asset, product, tuning or test outside this directory changed.

On a01a7544ec1e98ecc4b1fbf4b2881ed5a7f587ed, attempt 1 only, 35 s estimate / 70 s stop; 17,439,555,584 bytes free before, ≥5 GiB checked before each decode. From repo root: `time timeout -k 1 70s python3 -B tests/B15903/measure.py ../vr-cash` using an existing local media checkout. Exit 0, 15.039 s wall (14.872 s internal). No other starts. No network audio, paid credits (0/0), generated media, listening, browser, headset, guard or gameplay test.

## Coverage and interpretation

- [Played inventory](../../src/sound/PLAYED-SHOP-MUSIC.md), [ranks](../../src/sound/ranked.json), [manifest](../../public/audio/manifest.json): 26/65 in B15898 excludes menu.tap; include its four pieces for 27/69. All 69 machine checks passed and both shipped readbacks passed; 138 files plus camera.charge in both codecs = 140 single serial FFmpeg decodes, each matching its listed SHA-256 prefix. Original camera.shot.take1.wav failed the hole check but is **not** the shipped file: the first cut uses its remake. None of the 27 is in notShipped.
- [Measurements](numbers.json) by [script](measure.py): file suffixes are one-based; pair, camera and stress indices zero-based. Arrays L/R/M are the shipped stereo channels and arithmetic mono, NOT the listener's ears. dBFS, 48 kHz; peak = max absolute sample, peak4 = estimated peak after 4× Kaiser-8 polyphase interpolation (not a certified true-peak meter); rms50 = maximum sliding 50 ms RMS, rms = whole file. First/last active ms use 1 ms blocks ≥−40 dB relative to that channel's loudest block, end exclusive. These differ from the shipper's gates.
- 122 within-codec, within-ID pair comparisons across all offsets. Pairs report signed normalized dot product at maximum absolute value and lag in samples; denominator uses both full energies to avoid trivial edge matches. Maximum |r| 0.852979, none ≥0.98, no shifted digital near-copy detected; does not prove perceptual difference. No individual file reached 0 dBFS at 4×; only Opus camera.shot.1 (−0.831) and shop.under.2 (−0.967) exceeded −1.
- [007 §3.6](../../kit/addenda/007-quiet-takes-and-rows-of-several-pieces.md) starts perf pieces within 1 dB. Screen here is decoded **mono** rms50 spread >1 dB; individual channels also reported. A diagnostic only for two-take one rows, not a retroactive shipping rejection. No claim about approval or semantic correctness.

## Decisions vs piece zero

- Hold shop.under: alternate mono rms50 +10.53/+10.49 dB (Opus/MP3). Hold tonic.splash: −10.98/−10.91 dB, onset 987 → 80 ms both; it can also start with tonic.grow in [items.ts](../../src/shop/items.ts). Hold unrestricted coins.single: [record](../../audio/records/coins.single.md) identifies #3 as wood ringing vs two felt taps, yet shop emits it on a hit to a man. End 896 vs 244/253 ms; mono spread 1.07/0.25 dB. #3 is listenFirst, not rejected.
- Other perf spread exception: darts.wall 1.79/1.72 dB; [#3 received an extra 1.7 dB reduction](../../audio/records/darts.wall.md) to meet shipped peak limits. Review crackers.single: #1 (already playing) and #2 are listenFirst for peaks in the first 5 ms; raw R rms50 span 7.02/6.90 dB, mono 0.73/0.69. These two and the coin are the only queue flags here.
- Other one-row mono spreads above 1 dB: fire.ball 2.51/2.71, crackers.string 1.42/1.29, tonic.grow 1.29 Opus only. Tape buttons have 0.095/0.077 dB mono spread despite L 3.66/3.71. Ball floor 0.087/0.035, ball wall 0.036/0.064. A change in raw channel is not necessarily a change after placement.

## Actual simultaneous camera hooks

[items.ts:411–421](../../src/shop/items.ts#L411) emits shot, print and charge at one tick; the next snap requires 3 seconds (180 ticks), not three overlapping shots. Dry aligned arithmetic at unity before any player edge, panner, room, duck, guard or other sounds. Worst stereo channel / mono, estimated 4× dBFS:

| Shot / print + fixed charge | Opus | MP3 |
|---|---:|---:|
| 0 / 0 existing | +0.562 / +0.520 | +0.195 / −0.010 |
| 0 / 1 | +0.559 / +0.518 | +0.189 / −0.015 |
| 1 / 0 | −0.782 / −0.828 | −1.046 / −1.245 |
| 1 / 1 | −0.782 / −0.828 | −1.046 / −1.245 |

No worse 4× maximum than existing; not a clean bill of health. Opus raw sample R reaches +0.459 vs existing +0.457. Shot mono end shortens from 2340 to 1878/1877 ms, print from 1070/1066 to 808/800; charge persists to 3000. Floating-point overshoot is not evidence of actual game clipping.

## Artificial adjacency stress only

336 checks, keys codec/id/ticks/first/second. Unity dry, all distinct orders vs repeated zero, 0/1/2 ticks at 60 Hz, not proven input traces or worst-case search. Largest distinct-order 4× channel peaks and repeated-zero controls **at that same delay**, dBFS:

| ID | Ticks | Opus distinct / 00 | MP3 distinct / 00 |
|---|---:|---:|---:|
| menu.tap | 0 | −2.06 / −0.74 | −2.40 / −0.90 |
| tape.buttons | 2 | +1.58 / −3.11 | +1.04 / −3.26 |
| ball.floor | 0 | −0.11 / +0.62 | −0.38 / +0.42 |
| ball.table | 1 | +0.36 / −1.91 | +0.03 / −2.25 |
| ball.wall | 1 | +1.80 / −0.92 | +1.28 / −1.33 |
| darts.bounce | 0 | −3.19 / +1.14 | −3.34 / +0.83 |

[Card fingertip](../../src/shop/touch.ts#L401) enforces 0.2 s (12 ticks) per hand plus rearm and at most one physical tap per tick. These stress delays are not same-hand physical repeats. [Shop press aggregation](../../src/shop/system.ts#L1079) deduplicates identical strings within a tick, not all paths by sound ID. [Deck keys](../../src/shop/boomkeys.ts#L142) require a new contact per key (at least an off tick before same-key reentry, i.e. ≥2 ticks); different keys, held work, delivery and post-release gates differ. No tape load, music or hiss in this button-only stress. [Impact noise reader](../../src/shop/hears.ts#L2164) iterates qualifying hit/landed rows by speed/surface without an ID cooldown, not proof of such a trajectory. Check rapid legitimate inputs with the live graph before inferring safety.
