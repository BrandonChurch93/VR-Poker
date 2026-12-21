# B16870 · Tonic contact in a stepped night

Base e4f851a3526e1da8723da8ce4f2881622d925358. Run `timeout 170 node_modules/.bin/tsx tests/B16870/trace.ts` at the repository root with shipped public audio and FFmpeg. This uses actual mouse inputs derived from B16850, poker shortcuts and four fresh live-mode nights, seed 877, 60 ticks/s. No renderer, scene overrides, scripted effects, real playback or audio output files. The sound list timed 635/657 lines. On Dec 21, 2026 MT: setup within 180/360 s, baseline 66.540 s (75/150), corrected run 66.523 s (85/170), PASS. Final stdout SHA256 0965ec62c6ffc30bd29924f74160e226d148a53c12588b012cfb1c38435c0b57.

## Why change playback

A fresh squeeze while still touching the now whole hair correctly selected the other splash at 6456. Its first measured sound was 980 ms late in both encodings. The shipped span for piece 1 also starts at 0.98 s, versus 0.08 for piece 2. The shop now skips only the excess quiet at the front, in whole ticks using the measured span. Piece 1 starts 54 ticks into the same file (0.90 s); piece 2 is untouched. No new randomness. The only difference in sorted logged tonic and G5 play rows between runs was this offset, 0 → 54. Both player.ts and tools/lib/mixer.mjs read offsetTicks.

## Original path

Tonic cost $30 once (4480), delivered 5035, right grip 5276. No play row on the pickup tick. The later $20 at 5959 is a separate hairspray order, not a tonic charge. First trigger opened the cap. Next trigger at 6030 did not fire an in-air cue; application waits for head contact (src/shop/hears.ts). Growth and the two head cues coincided at 6433, and Sal spoke 12 ticks later.

Files below are relative to public/audio/{opus,mp3} with .ogg or .mp3. Both sets decoded to the listed durations. Last column: first 10 ms mono window above −50 dBFS RMS at 48 kHz, relative to the event assuming on-time playback. This absolute threshold differs from the project's per-file relative sounding span; it does not establish the first audible sound.

| Tick | File | Seconds | Threshold ms |
|---:|---|---:|---:|
| 5046 | voice/G5.10 | 5.04 | 40 |
| 5494 | sfx/tonic.open.1 | 1.20 | 10 |
| 6433 | sfx/tonic.splash.2 | 3 | 310 |
| 6433 | sfx/tonic.grow.2 | 3 | 210 |
| 6445 | voice/G5.13 | 4.62 | 50 |
| 6897 | voice/G5.r02 | 0.76 | 30 |
| 6988 | voice/G5.14 | 2.77 | 30 |
| 7154 | voice/G5.15 | 4.76 | 30 |
| 6456 (repeat only) | sfx/tonic.splash.1 | 3 | 980 → 80 |

Opening matched the held bottle (0.359, 0.850, 0.279 m). Splash and growth matched Sal's drawn head (−0.008, 1.177, −0.560 m). His reply had the Sal.mouth log fallback and a valid drawn mouth for live placement (0.001, 1.051, −0.352 m). Actual device scheduling, panning, audibility and quality are UNKNOWN. In particular the stronger part of splash.2 crosses this threshold after the growth and reply begin; its quieter lead was not removed.

## Controls

- Original: antes 6660/11370, folds 7620/12420; hand one ended 11092. Hair persisted and a new deal followed the second ante.
- Repeat: release, squeeze at 6456, hold 65 ticks. Exactly one extra splash at the new head position; no second growth, G5.13, cap or charge. Antes 6720/11490, folds 7800/12540. No incidental repeat on the sustained press.
- Miss: held open bottle away from heads, trigger down for 600 ticks from 5996; only opening, no growth. Empty hand: trigger at 3888; through 4008 no tonic cue, growth or charge. The kit specifies no finite dose counter; this is not an invented empty-bottle state.
