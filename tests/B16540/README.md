# B16540 — paid whiskey returned by Vince

One capture-engine route at night.later seed 1987, not a visitor or headset run. The parent is 99852cea494cc8643517859340c9c6b13539765f (lead/join-b16532); the tested commit is 3316e707257f45be8b9cab200cb56028b952805e, test blob 2bd990050f8d99a6d543b22c4959361008bd7399. No product changes.

The stock whiskey-source cases stop at the take with a spare. B15689/neck follows a single, still tilted bottle to its first tick back; shop.vincekeeps follows a spray can to rest. No previous identical landing plus spare plus fresh grip found in available history/tests.

## Scope and results

The scripted input source is sampled continuously. As in the stock capture fixtures it sends two Buy presses, a fist press to prime Vince, and poker inputs (ante and fold); these are not physical menu taps, a physical punch or manual card/chip gestures. It drives actual grip poses, moves and tips the left wrist near Vince and opens it after the take. No synthetic spill, confiscation, hand end, return, regrip or edits to world state. Only this short tilt and this return trajectory are covered.

The raw log uses completed tick numbers. Two $20 house debits at 31 and 912, served at 849 and 1444. With bought.1 right, bought.2 left, the latter spilled at 1905 and Vince named it at 2111. It was away for 3,757 ticks starting 2112. The player folded at 3135; Vince received the pot at 5729. Hand end and the one return were at 5868. The bottle settled intact on felt at 5886 at [-0.117579, 0.88, 0.073195] m. The left grip returned at 5966 and persisted to 6126. Body plus neck measured 735.217816 mL at request, landing and final grips; the spare measured 750 mL at the end. The right grip was checked on 4,472 consecutive steps starting at 1655. Exact landing coordinates and residual fill are observations, not universal requirements.

## Run receipt

Two of three starts used Dec 21, 2026. Setup 15:06:36–40 UTC: reused existing install, verified ignored reference copies, fetched and branched on B16532 because hands changed. Free bytes 17230221312 before verification and fetch, 17230065664 before switch; projected 512 MiB. Probe 15:07:04–26 UTC: 17230000128 free, projected 256 MiB. Each had a 5 GiB floor plus projection, 120 s estimate and 240 s ceiling. No overrun or retry.

```sh
timeout -s KILL 240 node_modules/.bin/vitest run --project unit tests/B16540/return.test.ts --maxWorkers=1 --retry=0 --no-color
```

Exit 0; 1/1 test, 1/1 file, duration 19.59 s. SHA-256 of probe.log: 0484df099c2447519264907379a4663730b69dffc4a2158a4be81f32012a06a7. SHA-256 of return.test.ts: fd87fb4e8554772848836e57141ca15daf3ded5b2d26c4fa942c0f13fbc3578b.
