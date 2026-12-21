# BN · Voluntary fold, settlement and digital opening

**Gameplay and stereo checks passed on the single visit.** The [precommitted observer](https://github.com/BrandonChurch93/VR-Poker/tree/ef5fdd6d9bd4649e410be81a73887dde6d9646c5/tests/B15863/observer) ran separately from the sealed [BN package](https://github.com/BrandonChurch93/VR-Poker/commit/d8a7906215f926f64056f2ef6f153a3d72aac60a). The raw receipt deliberately ends at “review required”; the findings here include manual inspection of its four originals, controls, stock samples and numerical scores. This does not exercise the cassette handoff.

## Observed hand

- Native Sit at 19.916 s, ordinary Backquote panel. A once at 83.048 s changed $200 to $190, pot $40. [First actionable turn](turn.jpg) showed five cards before draw. Donnie had checked. The player voluntarily folded when a check was free, not under pressure from a bet.
- X once at 97.442 s. The [following frame](fold.jpg) shows Vince's turn and Donnie's “Check.” caption. That caption is not the player's move. Stock state at tick 4624 had the player in the hand; at tick 4646 the recorded last move was You, fold, tick 4638, zero stacks. Folded was true and inHand false. No further controls.
- The others reached showdown. Sal's push prompt was for $40 at 134.895 s. At tick 7477 the [settled hand](settled.jpg) had Vince $230, Donnie, Sal and You $190 each, pot zero. At tick 7890 the [next hand](next.jpg) had a live seated player, fold cleared, $190 and pot $30 at You: ante. All 36 passive samples had autoplay off and four balances plus pot totaling $800. No claim of continuous tick coverage.

## Opening comparison

Opus opening, dedicated 48 kHz OS stereo monitor. Baseline zero on both channels. There were 13 active Chrome checks in the first six seconds; maximum drift 19.646 ms across 316 checks. Both channels independently passed all three [window and negative-control requirements](observer/README.md), using absolute correlation. The receipt preserves signed results, including one negative value.

| Channel | Eight-second RMS | Peak | Onset from Sit, samples | Three signed correlations | Minimum absolute margin |
|---|---:|---:|---:|---|---:|
| Left | 0.07243 | 0.49341 | 17925 | 0.589, −0.619, 0.865 | 0.518 |
| Right | 0.09827 | 0.76950 | 17896 | 0.908, 0.909, 0.910 | 0.800 |

This is evidence for E1.01 in the actual digital output, not just a requested file or event. No sound was retained. Physical speakers and later speech were not tested.

## Receipt and execution

One T4, hardware WebGL2 readback passed; 103 HTTP responses, all 200. No external, transport, HTTP or page errors. Submitted Dec 21, 2026 00:22:28 MT, terminal result observed 00:25:30 MT, worker 161.228 s and supervisor 153.204 s. The function returned and its result was retrieved. Separate managed app stop acknowledgement was unavailable at evidence capture. No resubmission.

The local and worker pre/post checks matched all 128 files and 143879924 bytes, reconstructed from 97 unchanged files and 31 verified changes. No package bytes are included here.

- Site SHA-256: `9359004a8f446e0d10f258a5b0a92dd61ee48d61fd93c2e7cfcd6068c503f1d7`
- Pin SHA-256: `c29e78797d3125c2b7fc1153caeedd1ec47b76c920a0142402ee8724a5f6c14c`
- Operator SHA-256: `2226f0af63a2e30cf5e73e308c93f636626cb82ea0e883f0c7bca5bab76a7249`
- [Numerical receipt](result.json) SHA-256: `3bcaf8d866334798530b14a5c67238f4d9893545d495862d9afbb4466a58c1ad`. Its returned map contains all four original JPEG hashes and the [compressed trace](visit.ndjson.gz) hash; traceSha covers the decompressed stream. The image events are in that stream, not in the supervisor's empty images array.
