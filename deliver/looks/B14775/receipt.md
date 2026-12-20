# VR Poker · B14775 · whole-night verification

December 20, 2026, Mountain Time. This is a Node simulation of the game, not a browser, sound playback or headset assessment. No game changes, generated audio or renders. Only the output and checks belong to this evidence branch.

## Inputs

- Evidence base: origin/lead/gameplay-096ef406 at ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9. Private run: detached B14767 at 802f114e207b3ee382032ad9355de4de2dd112cf, tree b8b7c1f291d4efbf9c901b0ff5a01db9542f629b. Local bundle verified by git bundle verify; SHA-256 68e9860b42081c27d40607ec921d17d7ca9ee5c166320aba68a9fbf4c1136016. No private history on evidence branch.
- External reference copy: git archive HEAD:references/approved | tar -x -C ../out/refs on base; sha256sum -c MANIFEST.sha256 in that copy verified all 15 files including the contact sheet. Configured 14 distinct pictures present; prepareReferences() verified external copy against both checkouts. VRPOKER_REFERENCE_COPY set to absolute path of ../out/refs.
- Node v20.20.2, npm 10.8.2, npm ci --no-fund --no-audit. Sparse runtime, tests, tools and public/audio/manifest.json from the exact private commit, no gate-run history. Clean git status --porcelain before runs. Disk free 17 GiB.

SHA-256 from the private checkout:

```
0ac9eb0ac7d665827e7a0b187114b5c8e75e4097651a3bb68556bafffc9d1295  tests/night-deck-strict/proof.ts
99abeb76d064bed0e02bf39bab3a7baf5f95197d1f071a364aff3fff81159125  tests/night-deck-strict/deck.ts
aed2f302735cae67ad1be0d08eaa022b0d602dfa5f798b26ff7759a768dc3f74  tools/lib/gate-night.ts
60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a  public/audio/manifest.json
fe651bbca4e64fca10b9e987404aa0828462fbcb56b014b051948b853e31d555  src/sound/testing/listread.ts
```

## Launch record

14:13:24, strict attempt 1: exit 1 before any game step, ERR_MODULE_NOT_FOUND pipeline/blender/sal/sal.json imported by src/faces/rest.ts. Added tracked pipeline/blender/sal/sal.json, pipeline/heads/vince/presets.json and pipeline/blender/*/body.json to the sparse checkout. No edits. Setup-only issues: git sparse-checkout add inherits non-cone mode rather than accepting --no-cone; the optional cgroup v2 stats files were absent.

14:13:34, strict attempt 2; 14:13:43, stock gate attempt 1 on another CPU. No package script named nights. Commands from the clean private root (wall-time guards only):

```sh
timeout 52m ./node_modules/.bin/tsx tests/night-deck-strict/proof.ts
timeout 40m bash -ec 'for m in capture autopilot; do date -Is; ./node_modules/.bin/tsx tools/lib/gate-night.ts --mode "$m" --seeds 1987,1988,1989 --timed list --out "../out/$m.json"; done'
```

Both printed: THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.

## Results

Strict passed 6/6 at 14:18:27 (4m53.032s, exit 0). Stock passed 6/6 at 14:18:58 (5m14.128s, exit 0). Clean status after both. Run `node compare.mjs` here to check all three pairs and the strict terminal record. The saved strict.jsonl, capture.json, autopilot.json and gate.log match the original successful outputs byte for byte (cmp). The checks compare end-event fields and counts of happenings, not full event traces.

| Seed | End in both modes | Hands | End tick | Happenings | Player dollars | Lines | Once-only |
|---|---|---:|---:|---:|---:|---:|---:|
| 1987 | left | 23 | 121132 | 1729 | 840 | 645 | 163 |
| 1988 | left | 16 | 94328 | 1336 | 660 | 507 | 150 |
| 1989 | left | 17 | 102720 | 1449 | 240 | 549 | 151 |

Strict observed each legal rank/suit exactly once from tick 0 through each ending inclusive: 636,366 deck observations × 52 = 33,091,032 individual card observations. Stock checks after stepping, so its 636,360 deck observations exclude six initial worlds. The comparison checks both boundaries independently. Longest quiet interval 779 ticks in every run (limit 7200). No stuck turns, exceptions, deck faults, consecutive duplicate spoken lines or repeated once-only entries.

## Original seed 96 checks

14:14:16–14:15:52, 1m35.716s, exit 0, 17 GiB free before launch. Original Vitest fixtures, no injected sound loader or modified timing. The floor and air placements are synthetic, not captured user input.

```sh
timeout 20m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/men.keyfloor.keysnight.test.ts tests/men.keyfloor.rollnight.test.ts tests/table.allin-keyed-night.test.ts
```

8/8 passed across three files. Each of four key cases and three roll cases recorded one stake or payment, none while away. The keyed all-in night ended lost_keys_hand at tick 31025, with Donnie's same-tick return at 25634 and zero seat/pot count discrepancies. See seed96.log (terminal formatting and local root normalized).

SHA-256 of saved whole-night outputs:

```
46ee238285bfaf23ccacb0b47e6f7c8713138526a27860bd9fae352e57be7acc  autopilot.json
0e1779373a54c3f6d6333e3d6eb40ec06b40456ac9013a072678f79af2ef0ab4  capture.json
520131aee6befe42477b3c3b2f7b3af58268cf3df28665c9ff7aecfa8adae163  strict.jsonl
6530f57ad288655ad810c5c9cd2a5ab47ba72f38eec16f67f7b9b70dd04caee8  gate.log
```
