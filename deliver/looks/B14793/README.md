# B14793 | Paid flare, Vince’s jacket and return to poker

Final result: 2 passed, 2 failed (third.json, exit 1). Both independent drivers passed the unpaid-ante control. Both open-turn cases failed only the final physical stroke check, after all payment, speech, caption, sound and next-hand checks passed. No missing or mismatched target line was observed. Do not call the turn cases green or infer a drawn guard from a speech event.

## Reproduction

- Both published branches start at 802f114e207b3ee382032ad9355de4de2dd112cf. Test branch agent/paid-responses-b14793, final 9e3ea4cbb6616c6ca28af70ff89cfd952bbe0b36, file tests/paid-responses/flare.test.ts (SHA-256 641dfac4027d8bcd86729d10ebba1d87bd98f3d5a8442ec9d5425d98a4e6e286). Proof only on agent/paid-response-proof-b14793.
- Production executed locally only: private B14780.bundle SHA-256 9262d37ba180a187959b026483ca74f97bea3c624ecf38057f505a3d9830f65d, git bundle verify passed, fetched refs/heads/lead/b14780-proof at e3d4a7570ba19a99133d120d137a8199e99e67ba. Neither private commit nor bundle is in either branch. In a sparse worktree detached at that exact commit, use the single additive test from the test branch above. The executed file was compared byte for byte; tracked production diff empty. Running the public branch alone is not this production build.
- Node 20.20.2, Vitest 4.1.12, npm lockfile installation shared by worktrees, external reference copy verified, 8.6 GiB free before final trial. From the detached checkout, with ../out/b14793 already made and a fresh filename for any authorized future run:

```sh
node_modules/.bin/tsc --ignoreConfig --strict --skipLibCheck --noEmit --target es2022 --module esnext --moduleResolution bundler --resolveJsonModule --types node,vite/client tests/paid-responses/flare.test.ts
VRPOKER_REFERENCE_COPY="$PWD/../out/matrix-refs" timeout 300s node_modules/.bin/vitest run --reporter=json --outputFile=../out/b14793/third.json tests/paid-responses/flare.test.ts
```

Typecheck passed. Read testResults[0].assertionResults[].meta.trace in each saved Vitest JSON. The trace spans are [count, first inclusive, last inclusive]. The table below uses exclusive ends for speech and body intervals. Body samples are world ticks; engine input, game, sound and talk events use their own tick stamps.

## Independent inputs and outcomes

All four use night.later, live, seed 1987, no autoplay, empty external presses every frame, no source swap, world edits or injected outcomes. Mouse uses room.v1 projection, held card and other index, actual E lean and pickup, T strike and E/T at Vince’s lapel. Scripted uses fingersOnly throughout, felt-card taps, take/squeeze/put, and an open left wrist interpolated toward the drawn jacket with regenerated joints. It uses no mouse trajectory or authored holds. This is an authored reach, not a human or headset reach measurement.

| Driver | Buy / debit | Sal reaches under / slides / delivered | Settled grip first–last | Strike / burn until |
| --- | --- | --- | --- | --- |
| Mouse | 855 / 943 | 1288 / 1437 / 1517 | 1704–1850 | 1789 / 2989 |
| Scripted | 725 / 726 | 1027 / 1176 / 1256 | 1303–1408 | 1353 / 2553 |

Each paid the house $20 once. The same bought.1 progressed from queue to table, held on both the object and hand sides with gripBlend 1, then released. Flare light and smoke functions became positive, flare.strike and flare.burn played at ignition, and the loop stop was requested on the last burn tick. This checks engine signals, not a rendered handoff, a decoded file or a listening test.

| Driver / pending prompt when touched | hands.jacket.vince / thing_done | C14.07 | Guard | Fold / pot pushed / hand ended | Next ante / last sampled tick |
| --- | --- | --- | --- | --- | --- |
| Mouse / turn | 3165 / 3166 | 3237–3349 | absent | 4689 / 7258 / 7396 | 7904 / 8969 |
| Scripted / turn | 2647 / 2648 | 2724–2836 | absent | 4127 / 6745 / 6884 | 7355 / 8420 |
| Mouse / ante | 2431 / 2432 | 2443–2555 | 2436–2564 | 3958 / 6766 / 6904 | 7412 / 8477 |
| Scripted / ante | 1988 / 1989 | 2000–2112 | 1992–2120 | 3392 / 5922 / 6060 | 6531 / 7796 |

Each had one hands.jacket.vince event with moment C14.m02, one corresponding game receipt, and Vince’s C14.07 set off at that exact contact. The turn cases wait the bounded 1200-tick observation window after the stroke input, not a fabricated turn advance. Both timings preserve the player’s pending decision, accept the physical fan fold, pay Vince, accept another physical ante and reach a second five-card player turn. All 52 distinct card IDs remained present. At settlement, physical piles matched the game (You/Donnie/Vince/Sal $170/$170/$270/$170, empty pot); second turn $160/$150/$260/$160 and $50 pot, plus the $20 house debit.

## Talk versus body priority

Per kit/addenda/001-shop-lines.md, buy.flare intentionally has no moment. The first card gives Sal G1.01. use.flare.strike gives G4.m08: Sal G4.12, Donnie G4.13, Vince G4.14, in that order. The separate jacket touch is level 2 despite the older optional flag. Each target occurs once per night. The full speech ticks / timed placed caption ticks are G1.01 376/372, G4.12 210/204, G4.13 161/154, G4.14 118/106 and C14.07 112/108 in all four cases. All matched the timed word parts and text, one non-silent play from the correct mouth, no stop, no cut or not-loaded flag.

The open-turn runs interleave the higher-priority A2.01 before G4.14; Vince begins G4.14 at its end (2373 mouse, 1912 scripted). A3.02 finishes at 3232 / 2719 before the jacket line starts. These waits fit kit/11-TALK.md section 4. They are not missing responses or repeat lockouts.

The physical booking is separate. In src/scenes/men/gesture.ts the 12+8+12 puppet steps require 128 ticks free. src/scenes/men/known.ts treats a pending player turn as actionable now and reserves the earliest next move for Vince (src/game/gaps.ts, manMove lower bound 1 second). Both turn traces show 96/96 sampled puppet steps free by gestureFree but only 60 ticks available, no since stamp, then expiry. Reservation tuples are [world tick, action, gestureFree, available ticks or open, cue, since, deadline]. At ante the horizon is open and the guard reaches full share within 3 cm of the drawn lapel for 36 samples. The strict assertion remains red on the turn; the booking rule explains it but does not establish whether the design should change. This is engine evidence, not visual or manual signoff.

## Preserved development negatives

- first.json (uncommitted prototype, two failures): an unleaned mouse click did not acquire the served flare. The scripted route reached hand two but a test confused the sale’s raised tick with dispatch; givenTick follows dispatchedTick by one. The initial caption expectation also needed word-time alignment rather than file start. This is diagnostic only.
- second.json (992882879ff68098de7a2eec48b29f9dcd68bcb3, four failures): both mouse cases found stack.You.13 in the left hand while the test checked only right. Scripted turn had no guard; scripted ante measured 127 rather than 128 by mixing input and pose clocks. The final test checks the same stack’s actual holder and samples both guard boundaries on the world clock.
- third.json (9e3ea4cbb, two failures above): final trial, no further runs. Raw SHA-256 in order: 19f15cdab245aa286851b0a12486b99feeca870d252f2293183e3e2ff7d2a2c4, d9ab1351c8c92ee79f83947aa025f757cdfb0efa0e4a15d92aabdb00150b4710, fe025da6c81cfca34f48158ac370b35880ee62cff8da399fa83a45450808f495.
