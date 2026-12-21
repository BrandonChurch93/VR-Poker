# B15110 · One unlit single in flight

20 Dec 2026 MT. 21/21 distinct man × impact-stage cells passed on J 838a3ca04d0202fe9c2c33f2beed99a8b69bc0de, tree 03f06b9683a903a83240a68d7078e1c93dba0838 plus tests/B15110/single.test.ts blob 684ca867358aa4d8bc859e5bcf3001ac60ea1780. No game changes. Not a whole-pack throw, resting single, ignition, physical headset or render.

Each fresh night.later 1060, live, byHands, autoplay off. Controller inputs through headsetSource, no named hold, use, purchase or injected world state. Poker decisions alone use shortcuts. Right index opens house card, pays $20 at 421, string settled 1007. Right squeeze grips it, trigger pulls one at 1137, left trigger catches the falling single at 1147. Right hand retains the unlit string. A wrist stroke releases the single. Fourteen free-flight samples precede the first hit. Item retires once, one crackers.single sound play at the target, matching dispatch on impact, game receipt next tick. No audible playback claim.

## Timing

The intended stage is the pre-step value on first contact. For one-tick deal the wrist launches from ante, not deal. The other six release and hit stages match. Times in ticks; actor means a matching action argument or gesture event, not dialogue or drawn motion.

| Stage | Hit | Sal answer | Vince lean | Donnie lean |
|---|---:|---:|---:|---:|
| ante | 1288 | 1292 | 1292 | 1292 |
| deal | 1517 | 1900 | 1520 | 1520 |
| before_draw | 1593 | 1900 | 1596 | 1596 |
| draw | 2699 | 2704 | 2704 | 2704 |
| after_draw | 3436 | 3444 | 3440 | 3440 |
| showdown | 4349 | 4352 | 4352 | 4352 |
| pot | 4879 | 4884 | 4884 | 4884 |

Observed maxima: 0.717401 m to fixed shoulder vs 0.500000 m using supplied head lean (maximum 0.26 m); throwing wrist from swing start to hand end 0.367717 m leaned. Peak commanded wrist speed 4.558 m/s. These are simulated offsets, not proof of posture or comfort.

All 116937 stepped ticks: 52 unique cards with matching IDs/faces, cash + pot + expense conserved. Each game ended hand 1 after the hit, $160 pot to You; balances, shares and physical stacks agreed. No redeal credit.

## Attempt accounting

Logs include UTC, disk space, commands and test hashes. TS 92577 and 39252 passed (30/60s each). Sal ante 62564 (30/60s) red: initial observer counted a whole-night sound row every subsequent tick, 4397 reads. Only reader corrected per src/core/world.ts SoundSlice; assert exactly one matching play, source and tick. Sal 72962 passed (40/80s); untouched side antes 28845 passed (60/120s); remaining six phases serial 78068 passed (390/780s). No repeated green cells. cells.json concatenates only these three successful selections. cells.tsv is the compact index.
