# B15100 — left rear slip during a live draw

Test and evidence only on 121010726ab5ac0d10c58a7d948fd909bc93b05d. No product edits, old test reruns, renders, forced tracking gaps, world writes, or simulated button commands. The controller inputs are generated from ordinary scripted grip poses plus a left pinch roll and seated wrist motion. The game receives head, grip, squeeze and trigger. Both hands remain tracked.

## Distinct input and history

Checked the available local test histories, related proofs and remote branch names. B15093/96 used a right pinch before betting ended, B15069/76 a high fan swing, swap-exit a forward slot 2 toss and rejoin, and the historical tracked-loss tests interrupt tracking. No prior low left single-card rear slip during draw with a different subsequent intentional exchange located.

Live night.later, seed 1987, recorded line lengths, autoplay off. Ante, lift the fan right, knock left, wait for the draw. Pull slot 0 left and rotate the pinch face down. Carry sideways above the felt then back through the chair/crate gap. Open at [−0.326, 0.84, 1.162] m. Unlike the right-hand route this never hits the wall. Hold the other four throughout recovery. Then take slot 1 and deliberately put that one across the line.

## Result

| Input or world state | Tick | Observed |
| --- | ---: | --- |
| Draw pending | 2063 | You, pot 40, four stacks of 190 dollars |
| Earliest measured exit | 2201 | Held card.22, slot 0 |
| Open | 2234 | Left grip empty, no throw registration |
| Floor | 2263 | No attributed pickup |
| Return starts | 2278 | From actual resting place, z 1.847 m; closest full-height reach still short 67.8 mm |
| Home | 2344 | Exact slot 0, face down, free, 143/180 ticks since exit, still You:draw |
| Deliberate second pinch ready | 2466 | card.10 from slot 1; slot 0 undisturbed |
| After draw | 3339 | One crossing [1], one swap, card.10 discarded, card.33 replaces it. You:turn |

At every step 52 unique IDs and rank/suit pairs. No player expense, false fold, refused move, extra exchange or phantom hand. During recovery the full hand and pending draw matched every tick. The money ledger reconciled tick by tick after the exchange: only Donnie's 20 bet at 3338 raised the pot to 60, leaving Donnie 170, everyone else 190, total 800.

The 66-tick managed return started at zero displacement; peak step from floor through home 49.56 mm. Closest observed man's hand point after release 473 mm. Peak measured left wrist speed 1.68 m/s and maximum shoulder reach 443.3/540 mm during the roll, carry and recovery, with negligible head offset. The test checks oriented vertical half-height against simulation solids at tick samples. It also samples eight subdivisions per step against conservative whole-card bounds: chair clearance 20.52 mm, side furniture 51.33 mm, rail crossing 133.33 mm. Rear wall clearance 98.27 mm to the simulation room limit. These are simulation checks, not mesh, fingertip, headset or rendered proof. No claim for arbitrary clutter or multiple simultaneous releases.

## Attempts and commands

1. Strict 93694 passed. Physical 90841 failed at the projected chair check, not a game refusal or a failed return. A single diagonal 22-tick approach to [−0.326, 0.965, 0.73] above the seat crossed the horizontal chair projection by 53 mm while still held. The 3D tick solid check passed. The card reached home at tick 2344, still You:draw. This attempt stopped before the deliberate trade. See left1.log.
2. Strict 99251 passed. Physical 19315 passed in 12.43 s. Only the 22-tick held approach changed: 14 ticks sideways to z 0.55 then 8 back to z 0.73. Identical bounds, opening tick, grip, floor, recovery, home and post-recovery test. First exit measured anew, not pinned. See left2.log. No third run.

~~~sh
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15100/*.ts
node_modules/.bin/vitest run --project unit tests/B15100/left-draw.test.ts
~~~
