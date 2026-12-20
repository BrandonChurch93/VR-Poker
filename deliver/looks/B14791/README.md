# B14791 · One paid pair, three men, two deals

The regression passed on both builds. One purchase of each tool removed four areas of hair and restored them on three men in the same game. Sal kept his full hair through the next deal and departure. A fresh night with the previous talk memory started with Sal bald and all five other hair flags at their original values.

## Test and evidence

One added file: tests/tonic-night/pair.test.ts, SHA-256 `3c2d858383764084cbb84fa3019233cc7d9d3652f276ba7b0750898a1a0ddf11`. No existing test, product, state fixture or timing changed. Each run used a clean committed worktree, npm ci --no-audit --no-fund, the external reference copy (15 manifest rows and 14 configured filenames verified), and:

    NO_COLOR=1 ./node_modules/.bin/vitest run tests/tonic-night/pair.test.ts --maxWorkers=1 --reporter=verbose

| Run | Product parent | Clean run commit with the test as sole difference | Result |
|---|---|---|---|
| public.txt | 802f114e207b3ee382032ad9355de4de2dd112cf | cada67a66ee6c986e4a542316adddfa6ea2f91a9 | 1/1, 12.97 s |
| joined.txt | e3d4a7570ba19a99133d120d137a8199e99e67ba | a31d14ffdb5c49f43c471c3223faa4b6eb11063d (detached, local only) | 1/1, 12.65 s |

Product parent B14780 tree: 25377e799c875c945910363373b8f444bb4f95b2. The added test was not present in that commit. The detached test child differs from it only at the path above. The public test branch is agent/tonic-night-b14791. Neither public branch incorporates the detached history.

The two logs omit checkout paths, blank lines and wall-clock starts. The ten lines selected by `rg '^(PAIR|SHUFFLE|DEAL|RESET)'` are identical, SHA-256 `286803ac46a5d302cb88d1141676481c4b2ba739acdad84381e0b1b14ebf1329`. The public test and its imports passed a targeted strict TypeScript check with --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client.

## What the test adds

shop.tonic-recut (B13846) already tries Sal's opposite order: tonic, new-hair cut, restore with the same bottle via scripted hands. shop.tonic-seam checks repeated entry and a deliberate second shake. tonic-replies/queued checks conditional remarks. men.gestures and men.salacts cover individual performances. shop.joined-comeback uses one item per game, so Vince and Donnie have uncut hair when the tonic arrives. shop.section7-joined follows protected pieces rather than hair. Those existing tests were inspected, not edited or rerun for this proof.

Here, night.later seed 1987, with the audio list read, waits for the player's first ante. Scripted purchases cost $30 each in game money; both were served and settled, and the player's actual pile and game balance were checked after each. All uses occurred during that ante. The shop engine's recovery flags, the projected world hair and the bald and mustache facts are checked after each change. hairOf reads the same flags passed by the three men's draw routines to applyHair. These are draw instructions, not pictures.

| Action | Input tick | First line and start tick | Response probe |
|---|---:|---|---|
| Sal sides | 1430 | G5.07 at 1431 | G5.07 gesture while speaking |
| Vince strip | 1618 | G5.06 at 1920 | Cue-matched start 1808 |
| Donnie mullet | 1979 | G5.03 at 2010 | Cue-matched start 1984 |
| Donnie mustache | 2261 | G5.05 at 2262 | Cue-matched start 2264 |
| Donnie restored, both areas | 2475 | G5.11 at 2476 | Cue-matched start 2480 |
| Vince restored | 2834 | G5.12 at 2879 | Cue-matched start 2836 |
| Sal grew full hair | 2941 | G5.13 at 2969 | One whole-body answer at 2944 |

Sal's two null shop-gesture fields are not missing answers: his cut uses the line gesture and his growth the answer action keyed by use.tonic.grow.sal. Each of the seven direct actions had one matching thing_done for the input and a next-tick delivery. No shop press was refused.

The first shuffle after growth raised use.tonic.shuffle at tick 3306 (given 3307), and G5.15 started once. Hand one paid out (pot_ended 7041, pot_pushed 7911, hand_ended 8048), with four-seat dollars net of both purchases. No new callback at the second shuffle, 8371. The second deal finished at 8891; by 9175 each seat had five cards, the player's row was settled, and piles and pot matched the game. The test checked Sal's full hair every tick after his growth response through the end of this night at 9823. A new game with the prior talk memory reset the hair flags and pending callback.

## Limits and trial history

The first public draft expected the callback at deal two's shuffle. It failed because growth precedes hand one's shuffle. The correction asserts the first shuffle after growth and checks both shuffles without pinning ticks. The second draft passed; the final version also asserts Sal's two distinct responses. No product defect was established.

The test uses action and poker presses, not fingertip purchases, physical cuts or controller tracking. It does not prove a visible Tripo mesh change, every reply's entire motion, use during later betting or draw stages, persistence of an untreated cut across deals, long nights beyond this departure, or browser save/reload. No contact trials, full suite or render were run.
