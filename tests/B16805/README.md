# B16805 — Thursday retrieval gates

Test only, direct parent bceb46ab6108e6d2749722aef43e67c761866c65. Source tree ef68f5faf639b2e2f2f0d8af976106e489c6eb11; manifest c6816c8153126ecab13ea1157950b1a9bbeb37aa; config b2077195d72d81baffd66a6463069b2027861456. No changes to stock tests, player, scheduler, cache limits or assets.

## What the caller knows

This is an isolated live-mode event fixture, not gameplay frequency evidence. The controlled second-night memory marks other eligible short exchanges heard. Seed 1, no script pick. Engine steps at 60 Hz with a selected set of game inputs, no table scene or hand drive. The real adapter, talkJoin, loader.lineReady, sound log, pageWants and player decide what to say and play. An audio clock advances once per tick; no wall waits. The full manifest supplies file lengths and word metadata. As in heldnight, transport uses tagged data and a metadata decoder, not browser audio. The three Opus files are independently decoded read-only for source thresholds, not used to influence the clock.

The player turn at 780 does **not** identify Thursday. Sal's A3.02 begins at 792 and ends at 877. The pool picks D1.m07 at 877 when his line ends. The first page queue notice is 877; between-cause spacing holds the opener to 882. That is **5 ticks of advance notice**, not enough to hide 72 ticks. The first reply has 146 ticks from the opener. This history is a control, not a guarantee of even five ticks in general.

## Separate barriers

The promise is installed before background loading. Tick −1 means setup, not a measured network time. Release is relative to the observed first exchange onset, not to request time. All four cases used the default 96 MiB decoded-line cap.

| Case | Observation | Peak sampled MiB |
| --- | --- | ---: |
| D1.42 network | One outstanding fetch; scheduler explicitly excludes D1.m07 at 877 and selects D1.m05. D1.15 starts at 882. Bytes arrive at 954; no retroactive Thursday play. | 95.94562 |
| D1.42 held | Fetched, decode pending. Demand at 882 joins it. 72 waiting ticks, one decode completes at 954. | 95.99506 |
| D1.43 queued | Fetched, decode pending. Real follower want at 882, ready at 954, no demand or hold at 1028. | 95.95844 |
| Warm | Already decoded at setup. No hold. | 95.98590 |

No fake readiness. A waiting network transfer is not an audible held line. The queued case proves the available lead absorbs the residual delay, not that the want initiated the background decode.

## Absolute ticks and overlap

All three Thursday cases have identical game-event ticks, selected rows, checked caption timing and target sound logs. All sources have zero file offset and no commanded stop. Source thresholds are first/last samples above −45 dBFS in mono 48 kHz Opus decode, mapped to scheduled time; not output-device or post-mix measurements.

| ID | Log / caption onset | Warm and queued source | Held source / lag | Held first above threshold | Held first checked word |
| --- | --- | ---: | --- | ---: | ---: |
| D1.42 | 882 / 893 | 882 | 954 / +72 | 954.24 | 964.92 |
| D1.43 | 1028 / 1034 | 1028 | 1070 / +42 | 1071.89625 | 1076.06 |
| D1.44 | 1093 / 1099 | 1093 | 1103 / +10 | 1105.09625 | 1109.06 |

Signed gaps in ticks (next start minus preceding end):

| Pair | Warm/queued words | Held words | Held threshold spans | Held buffers |
| --- | ---: | ---: | ---: | ---: |
| 42 → 43 | 30.98 | +0.98 | −11.30375 | −18.4 |
| 43 → 44 | 32.24 | +0.24 | −13.60875 | −20.4 |

The held case protects checked word boundaries, not silence between recordings. Threshold spans overlap; that is not a count of simultaneous loud samples or a listening verdict. Warm and queued starts have no drift. Late decoding does not retime the caption or game clock, so audio lags those visual cues. No rendering, actual mouth pixels, physical audio latency or hearing tested.

## Execution record

Three starts including setup. Start 2: Vitest unit project, tests/B16805/Thursday.test.ts, verbose. The network test passed. The comparison stopped on an incorrect fixture assumption that setOffTick equaled speech onset. Start 3 corrected that distinction using the independently observed queue and configured A3 floor, kept the onset/gap/offset expectations and executed only the comparison with -t "distinguishes a held head". It passed. The network case was not rerun; there is no claim of one combined green invocation. Strict tsc --noEmit exited 0 in both. Logs replace the local workspace path with a dot. This neither reruns nor supersedes livesound.heldlines.test.ts:169.
