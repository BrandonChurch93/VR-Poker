# B15793 #1 · BJ hand and named farewell observed

One uninterrupted desktop visit passed the [frozen gates](https://github.com/BrandonChurch93/VR-Poker/tree/da78328fd77d4b19158562b77b6a93139d77ff82/tests/B15793). Submitted 2026-12-20 23:52:44 MST; explicit stop confirmed 23:57:05 MST. Total 261 s including retrieval and shutdown, 213.615 s worker. One T4 and no retry. [Exact scrubbed receipt](result.json) SHA-256 58067fc1c2cb6aecb59e130180e14cfd1835057bd28273c9c9eb72dfd04f6789.

BJ 4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487 matched pin 0e3d78ed0d917323839a64d55d12e96a55fed4f9af9432f710e4641cb2db663e. Chrome 159.0.8154.6 passed exact spawn and CDP checks with two identical headless platform entries and one empty delimiter pair. ANGLE NVIDIA Tesla T4 WebGL2 readback passed. No page, external, HTTP or transport errors.

## Player actions

Hand 1: ante at $30/$200 to $40/$190. Check at $40 then call $10 at $60. With $70 in the pot and $180 remaining, [mark 9c](marked.jpg) and draw [Jc in its place](replacement.jpg), retaining 7d Ks 4d Ad. Check at $70 then call $20 at $110. Show, then Sal pushes $130 and ends the hand at zero. Hand 2 reaches You: ante at $30/$160 without further payment. W, H and a 3.869 s L hold start the departure. No E9.01 expected or observed while below $200.

## Digital output

The exclusive Opus reference, opening and ordered farewell sequence passed independently on both channels. Each row reports the weakest absolute normalized correlation and smallest margin over the wrong-speaker and off-time controls across all six windows (three per channel). The lag deviations are in samples at 48 kHz.

| Line and original frame | Minimum absolute correlation | Minimum margin | Maximum absolute lag deviation |
|---|---:|---:|---:|
| E1.01 opening | 0.5018 | 0.4303 | 30 |
| [E9.03 Sal](E9.03.jpg) | 0.5036 | 0.2019 | 9 |
| [E9.04 Donnie](E9.04.jpg) | 0.5930 | 0.4728 | 11 |
| [E9.05 Vince](E9.05.jpg) | 0.7599 | 0.5999 | 14 |

Sal’s weakest margin was 0.201865, just above the predeclared 0.20 minimum. The clock checks passed: 347 samples, signed monitor deviation from +13.2 to +39.8 ms and +18.875 ms overall. Both channels passed all three mid-hand energy windows. The pre-click baseline and the enabled lobby interval from +1 to +4 seconds had peak and RMS exactly zero on both channels. Sit down remained available for 5.028 seconds of observation, without a reseat.

All five original 1280 × 900 browser JPEGs are unchanged; their hashes are in the receipt. The monitor observed isolated digital output, not physical speakers, uninterrupted sample-by-sample identity, event counts, a headset, tab transitions or visual quality approval. No PCM retained.
