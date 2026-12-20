# B14842 — independent B14841 dice replay

Clean detached 0126c80781c8274918fbad7e32de61686b68e11b, tree 1489d64239c605283be25214464cf9dd196f6ecb, directly on 4ffd995fb6558cbd0eaa52077213395e5bde631e. Only change vs parent: added tests/dice-recheck-b14841/launch.test.ts. This receipt branch is based on the parent, not a copy of that test. B14830 and dice-hearing present, unchanged; no repeat of their suites. External reference copy verified. Clean before and after; 17 GiB free before each command.

## Unchanged commands and outcomes

```sh
export VRPOKER_REFERENCE_COPY="$(realpath ../out/refs)" TZ=America/Boise NO_COLOR=1
timeout 240 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/dice-recheck-b14841/launch.test.ts
timeout 120 npm run typecheck
```

Dec 20 2026, MT. Replay 15:10:39–15:10:58 (19 s wall, 16.35 s Vitest): 3/3, exit 0. Typecheck 15:10:58–15:11:07 (9 s wall), exit 0. One run each.

- Room, right: both dice released 153, hits 154 and 155, one read and hands.throw.donnie at 154. Hand ended 5240; reached next player's turn for You in hand two at 6510 with no duplicate.
- Abort, right: one lost tracking sample at 153; neither die stamped, no hits, read, heard act or event.
- Paid, left: both released 1082; 15 lost samples after launch. Only bought.1.2 hit at 1092 while untracked; one read, heard act and hands.throw.donnie at 1092.

Raw B14841 JSON is preserved in 842-replay.log. SHA-256:

```
85bd45942d19f05c784df97c01c2edebba3b4dbc1ae1b1730276449037675705  tests/dice-recheck-b14841/launch.test.ts
60c34d1535cd0cd791d50f54a5539a036304344c385d9a1a0ebfad9db499a561  tests/dice-twin/throw.test.ts
4cc6d3b4898f03e9e8b81eef32e39c3b82694b4498454a46d4fe0a230c8f75c4  tests/dice-hearing/provenance.test.ts
b4eeae720ef902ab02566034987a1d1a059d3f84e81411956159cbfd00dac5bd  842-replay.log
898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1  842-types.log
```
