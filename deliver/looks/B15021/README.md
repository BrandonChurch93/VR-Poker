# B15021 · Combined gameplay regression

MEASURED Dec 20, 2026 MT. TypeScript passed. All 40 added files passed 269/269 cases and 10 unchanged neighboring files passed 91/91. These two batches had no failures, skips or reruns. This is not a full-suite or release result.

## Identity and method

Clean sparse checkout of C 0400f69da12acf40f970f99134dcc52422129481, tree 28bc8fad31072b95219619fdf1d7b2ce1660be57. G 802f114e207b3ee382032ad9355de4de2dd112cf. No references or deliver checked out. External copy verified by prepareReferences after archiving tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 by ID. Node 20.20.2, npm 10.8.2, npm ci --no-audit --no-fund (82284, 17:43:25–31, 90/180 s); 28 GLB headers and blob IDs matched C. Each job checked at least 5 GiB free beforehand. Output kept outside the tree until after the final clean status. Log timestamps are UTC Dec 21.

| Job | MT | Estimate / cap (s) | Command and result |
| --- | --- | --- | --- |
| 45809 | 17:43:35 | 60 / 120 | npm run typecheck: sparse setup missing audio/FORMAT.json and TypeScript helpers under pipeline and kit/notes. See check-ts.log. |
| 37136 | 17:43:52–17:44:00 | 60 / 120 | npm run typecheck passed after including those original files from C via sparse checkout. See typecheck.log. |
| 30840 | 17:44:02–17:48:04 | 420 / 840 | npm test -- --maxWorkers=2 --reporter=verbose and 40 explicit files. 238.67 s, exit 0, added.log.gz. |
| 47436 | 17:48:07–17:51:01 | 300 / 600 | Same flags with 10 explicit original files. 171.54 s, exit 0, original.log. |

Both test logs open with file blob IDs checked before launch, then the command and individual results with ANSI styling removed. Unique passing paths in added.log match git diff --name-only --diff-filter=A G C -- tests exactly. The 37 earlier paths contributed 258 passes, plus 11 below. Original paths matched both G and C. No source, test, timeout or pin edits.

## Findings

- B15011, added.log lines 2386–2405: four pickups across both hands and either die. Separation stayed at 17 mm; the largest recorded depths for primary and companion were 0.7674 and 0.2873 mm rounded, and the primary returned within 0.00011 mm. Both dice settled on the table. A separate pose test covered 24 orientations per hand.
- B15012, lines 2395, 2442, 2446 and 2500: first all-in by ante, purchase or call fired and queued B5.07 once at ticks 5910, 6587 and 6614 respectively. The single nonsilent play events started at 5922, 6599 and 6764. Spending all 200 dollars before the ante offered keys at 4428 without triggering an all-in reply. The tests checked the 800 dollar total including spending. These are event observations, not a listening test.
- B15015, lines 2659–2660: only first ante/spend creates the separate cause. A later hand's call after the lockout did not repeat the spending reply.
- Original controls: table.dice 5, hands.mouse-dice 5, hands.qa5-throw 8, talk.cutsin 22, talk-moments 21, hands.qa5-all-in 2, engine.last-stack 4, table.allin-refunds 2, table.money-sameside-live 14 and table.money-xr-regrab 8.

No older standalone failure investigations, shader or browser checks, physical-device runs, deployment or shop return-to-play matrix here. Only the named selections are covered.
