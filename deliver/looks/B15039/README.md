# B15039 · Gameplay regression on D

MEASURED Dec 20, 2026 MT. Typecheck passed. Across 23 selected files all 111 distinct cases passed: 25 in the four additions, 86 in 19 unchanged controls. The first control batch had two missing-module errors. The affected file passed all three cases after completing the sparse checkout. No skipped tests or remaining reds in this selection.

## Provenance and execution

Clean D df7cd43343ac660a526380394ec247e0c1c9a1b0, tree ac53c98b5351fca394098a4934f3709a4f5bcaf0. C 0400f69da12acf40f970f99134dcc52422129481. Node 20.20.2, npm 10.8.2, Vitest 4.1.12. Reused B15021 npm ci with unchanged package and lock. External copy reverified by prepareReferences against tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. No originals checked out. At least 17 billion bytes free before each job. No source, config, test, input, pin or test timeout edits. Logs kept externally through the last clean status.

| Job | Start–finish MT | Estimate / cap (s) | Result and log |
| --- | --- | --- | --- |
| 82061 | 17:55:10–17:55:18 | 60 / 120 | npm run typecheck, exit 0, D-ts.log |
| 39543 | 17:55:20–17:55:46 | 240 / 480 | All additions relative to C, 4/4 files 25/25 tests in 22.79 s, D-added.log |
| 12776 | 17:55:53–17:57:47 | 420 / 840 | Controls 18/19 files 84/86 tests in 111.38 s, exit 1, D-controls.log |
| 58370 | 17:57:51–17:59:57 | 240 / 480 | Full original talk.pourfordonnie file, 3/3 in 123.75 s, exit 0, D-pour.log |

All test jobs used npm test -- --maxWorkers=2 --reporter=verbose followed by the explicit paths in each log. Logs include UTC dates, blob IDs, command, individual results and exit status, with ANSI styling removed. All control files matched both C and D. Fifteen match G 802f114e207b3ee382032ad9355de4de2dd112cf; the other four are B14997, B15011, B15012 and B15015 (13 previously passing cases on C).

The two page-player rows failed to import pipeline/sound/lib/heldnight.mjs at tests/talk.pourfordonnie.test.ts:172. Git sparse-checkout add supplied that tracked file and its decode-ms.json input. D-pour.log verifies the two inputs and test against C and D. No other file was repeated. The one overlapping real-hand case counts only once.

## What passed

- B15022: four empty-hover releases, both sides with and without Tab. Peak release wrist distance stayed below 560 mm. B15027: the ownerless pot stack stayed held for all 60 retreat ticks. Peak wrist 559.9991 mm rounded, one payment, one fact and reply at 1143, home by 1288.
- B15025: nine stare checks. Looks starting at the first ante and pot got one new check each at 6808 and 6772, respectively, 600 ticks after the next ante call. Both mouse and scripted gaze controls passed, as did talk.next.
- B15028: 11 protected-contact cases including opposite hands, deliberate wrap and intervening-object vetoes. Original guarded-sheet, grabbed, reconnect-close, glass-side, mans-thing and fan-pinch controls passed. These do not establish B15013.
- Desktop hands.qa5-pour (D-controls.log:474–477) delivered 32.5719314 mL to Donnie only, triggered C2.12 and left the ante pending. All six mouse-pour cases passed. In the separate seed 8 hand pour the cue was at 4400. The simulated page player read and started the corresponding F1.45 at 4695, with zero hold or offset. The 109,592-tick harness reported zero skipped and never-started rows, not an audible playback check.

The rejected bottle trial was not run. A successful pour does not settle the earlier held-bottle retreat issue. No other exhausted standalone routes, shader work, browser, headset, deployment or full-suite signoff here.
