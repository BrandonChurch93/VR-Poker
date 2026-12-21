# B16343 — Catching a falling tonic is not shaking it

Base 1330216283c50b7c6efd57b80ef3bdbb9f83e79b (tree 640e13cbab3838948b95487c05840b09d01fc572). Direct test commit 9efe81c7935d2edf8ab89ce566ebb728093f3c25. Green patch 485263bd1ca7f8050cb4db337582a7264af5a9ea (tree 6c279ca5741193c0877067cc3ed4da926ea52a57), src/shop/hears.ts blob b7c5fa5fcefd0464020df26b0725245555fd7cb9. Only this reader changed in production; any inventory refresh belongs to the join.

The reader now expires motion, a pending approach and trigger arming when the prior grip breaks. It checks both prior hands before reading either new hand. The first fully seated pose starts at zero travel. The cap, previous recipient and repeat-use seam survive. No delay or change of distance threshold.

## Evidence

Three starts on Dec 21 2026; actual seconds / estimate / group kill. Each log records available bytes before the relevant work and the copied reference checks. Local workspace path normalized and trailing spaces removed.

- [Setup](logs/setup.log) 0.535 / 120 / 240. Copied pins 15/15; tracked audio/FORMAT.json 32db6a0b515180eb46200ead3eaf40f857f2bd29.
- [Red](logs/red.log) 13.618 / 90 / 180. Direct continuity tests on unchanged reader: 18 failed, two continuous approaches passed. TypeScript 0.
- [Green](logs/green.log) 49.207 / 300 / 600. All 40 selected passed: same 20 direct tests, one exact controller replay, 15 original shop.tonic-seam (78f5920785385c7977c0e24a277eef9b17ddf02c), four held tonic rows from shop.by-hands (c6067cc6b60521d4149e2e88b43b6b7ec4f67c49). 162 filtered, not claimed. TypeScript 0. Log HEAD is the red parent; the log records the working file hashes before execution.

The controller replay is blob 9e8f9eb260e2dcf9e4d9294b645c86bbd6da6165 from 14f2c3ca04e6c793f24ee43b10e5141e34453f9d:tests/B16337/repair.test.ts. The [earlier red receipt](https://github.com/BrandonChurch93/VR-Poker/blob/ca4d2ea3c44b6c1b6ebe850ffd10e3121b1acdf0/tests/B16337/receipt.md) records the original premature repair at 2407. No trajectory change. Scripted purchases and initial takes, controller actions, no injected use. Two $30 purchases left $140 of $200. Cuts: Vince 1952, Donnie 2051. Donnie repaired at 2167. At catch 2407 (right grip 0.1428571) and through 2439 (grip 1), stationary wrist and zero trigger, only Vince remained cut. Real approach began at 2440; Vince repaired once at 2444. The delayed G5.06 voice at 2661 still belongs to the earlier cut, not G5.12 at cue 2444. No speech fix claimed.

## Green selection

With VRPOKER_REFERENCE_COPY pointing at the checked copies, run from repository root:

~~~sh
node_modules/.bin/vitest run --project unit tests/B16343 tests/shop.tonic-seam.test.ts tests/shop.by-hands.test.ts -t "a catch of the open tonic|^left:|^right:|the release seam, the shop|the opened tonic by real hands|the tonic worked by the hand at|opened and shaken on his head: use.tonic" --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/tsc --noEmit
~~~
