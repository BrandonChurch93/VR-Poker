# B16953 — independent fixture verification

All ten reported wordless cases and the no-file control passed. The separate handoff case and two controls passed. These are targeted results, not a full-suite result. No production, timing, approval, clip or catalog changes. No stock hand or subsequent run.

## Exact inputs

Base: 0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523 (tree 067671e52d88148d98cbcf82f05f0f317d3afafe). The operator ran taskset -c 0-2 npm test; [wordless](faces.wordless.txt) and [unvoiced](faces.unvoiced.txt) are interim logs, not final assertion diffs. The diagnosis compares their event data to the original assertions.

- [B16928 wordless file](https://github.com/BrandonChurch93/VR-Poker/blob/f36d9ad649a2b5c3dc7c4bc468841650cee97d4b/tests/faces.wordless.test.ts), blob 06fb78413600d9413e780da9d531eb185defea2f alone on base: tree 20dfb7aec11a643bd7ab06e7c19e705619398db1.
- Add [B16930 unvoiced file](https://github.com/BrandonChurch93/VR-Poker/blob/c90b89db135f480b771b5388b2fbf33edb84d99d/tests/faces.unvoiced.test.ts), blob 76df0e0d06fa2bf0221c8cb542f6e78dd191bf87. Combined [verification commit](https://github.com/BrandonChurch93/VR-Poker/commit/005afa69abd94fdeb02d3e3196a0cd6f73ca117c) tree a49e8d2ab3167d207b5aaeb91cf16884e1a5a780. Evidence files excluded from both trees.

## Wordless: 11 passed, 37 unselected

[Vitest JSON](result.json) and [assertion comparison](compare.mjs). The comparison matches baseline names at lines 282, 850, 906, 936, 977, 1059, 1083, 1130, 1164, 1266 and control 1354. Manual bodies are identical excluding comment lines (148 expect lines). The gap test retains the ordinary no-under and settle checks and distinguishes F1.27 (12 to 20 expect lines).

Seed 2: 71057 ticks, 399 lines. The operator's six starts match the overlay: F1.23 10723, F1.27 23622, F1.18 35723, F1.16 39748, F1.23 45615, F1.16 48868. F1.27 alone was under Donnie's D2.m02/D2.29 opener, not an ordinary gap. No new line started inside a sound.

The nine manual positives previously used a frozen end state. [B16928 diagnosis](https://github.com/BrandonChurch93/VR-Poker/tree/f36d9ad649a2b5c3dc7c4bc468841650cee97d4b/tests/B16928) identifies the active siren, not shown in the interim operator excerpt. The replacement fixture uses a quiet ante instead of disabling the guard.

## Handoff: 3 passed, 88 unselected

[Vitest JSON](unvoiced.json). The old :528 seed-1987 positive is absent: F1.12 starts at 14332, 20316, 37844, 48568, 49524 and 96480. Two puffs receive rows but neither starts during another line. Both seeds must receive a row in F1.12. Seed 2 supplies the live same-puff transition. B10196 independently controls A3.01 → B1.01 at puff 101020 and incoming row 101054; outgoing start was not recorded and is reconstructed from file duration. It is not a live seed-1987 observation.

Selected stdout:

    [unvoiced] MEASURED live Sal A3.02 → B1.01, F1.12 9852..9923, row 9858, clear 9870 through last tick
    [unvoiced] MEASURED the spoken handoff, both nights: a row began in 26 acts (1 of them begun while he was saying another); the most an act held on the tick before a row 0.4000 (a cut in one tick would drop that); the largest one-tick step of the 12 ticks after 0.1307
    [unvoiced] MEASURED the handoff by ticks (F1.12, act 63988..64059, row at 64008, second at 64038): browInnerUp added 0.3176 on the row's first tick, 0.1059 6 ticks later, 0 12 ticks later; largest one-tick step 0.0411 under the bound 0.0936
    Tests  3 passed | 88 skipped (91)
    Duration  122.81s (transform 3.56s, setup 0ms, import 4.46s, tests 118.18s, environment 0ms)

## Recorded commands

Node 20.20.2, npm 10.8.2. Three starts including setup, four minutes estimated each, eight-minute cap. Commands below identify the selections on the respective trees; the comparison reads existing results only.

~~~sh
export VRPOKER_REFERENCE_COPY="$PWD/out/work/keycheck" NO_COLOR=1
taskset -c 0-2 npm test -- tests/faces.wordless.test.ts -t "makes each sound in a real gap|one sound by hand" --reporter=default --reporter=json --outputFile.json=tests/B16953/result.json --no-color
node tests/B16953/compare.mjs
taskset -c 0-2 npm test -- tests/faces.unvoiced.test.ts -t "the spoken handoff on the two nights|B10196 controlled replay|the spoken handoff by its ticks" --reporter=default --reporter=json --outputFile.json=tests/B16953/unvoiced.json --no-color
~~~

SHA-256:

    d0bce918bcb00706f23c9443162f14ab59c52505bf57252fb34b3b4d2ba5b84e  faces.wordless.txt
    80f6fce72a5543ea53934727506212b218d37292960045625c42b2406fa51a2d  faces.unvoiced.txt
    9f9c75debb3d0a4e2d7dc42a97f7be976c61a5a13ebb9e1e465b17e313bbe4ff  result.json
    6b94ea9384a4b0b03f9f934f7153e914a51de97bcfb57483231859611cb020f5  unvoiced.json
