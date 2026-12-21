# B15030 · What the grip gate checks

MEASURED on clean C `0400f69da12acf40f970f99134dcc52422129481`, tree `28bc8fad31072b95219619fdf1d7b2ce1660be57`, before adding evidence. All three commands exited 0. No code, test, script, timeout in the suites, configuration or threshold changed. No rendering or physical headset.

## Original gate

MEASURED: hands.json contains all 17 configured names in order, all measured, passed, and heldIn equal to the requested name. No generic fallback reported. Sum of reported route lengths: 3,887 ticks; held: 2,436. The worst reported skin depth was 3.89 mm (cigar cutter, limit 4), thumb distance 7.333 mm (fan, limit 8), blend seven ticks (fan, rounded limit seven at 60 Hz), return 0 mm reported (limit 2). These are summaries, not per-tick traces.

- Fifteen seed-11 right-hand bench scripts: take, look, wait, put, rest. During all 3,254 script ticks the gate checks hand/hand, hand/head and felt extremes; on 2,246 held ticks it tracks grip, skin and blend. Thumb distance is read only when available after closure. The 30 additional ticks per script are advanced without those checks; lag and horizontal return are checked at the end. The tool asserts a table return, not sleep, full 3-D return or an uninterrupted single grab. See tools/lib/gate-hands.ts:73–169.
- Fan: seed 4, real table and game, right scripted hand, 161 held ticks, 805 card measurements, 97 raised ticks, five returned. Lamp chain: seed 2, right mouse route, 29 held ticks, one 55 mm pull, release, lamp off and poker move unchanged. Return here is residual chain pull, not a table placement. See tools/lib/grip-routes.ts.

## Original focused tests

MEASURED: focus.log, 141/141 in 95.08 s Vitest. The following are different routes, not independent coverage of all possible poses.

- hands.grips 4/4: right bench, stack and plural dice pinch, roll and glass fist. Checks the generic name, not a second die or core identity.
- hands.b12367-grips 58/58: 28 kinds per side with emulated controllers on the bench (56 ROW records) plus one combined fan/chain test per side (four OTHER records, scripted fan and mouse chain, not controller routes). The 56 rows total 14,468 ticks, 8,531 held, 8,195 with thumb readings. All have one grab/release interval equal to held duration and zero tracking or wrong-hold counts. Clearance, tracking, reach and felt are checked during the loop, contact while held, thumb after closure, sleep and horizontal return at the end. For the 13 non-core kinds per side a generic grip is allowed. See tests/grip-loop.ts.
- hands.padgrips 30/30 and hands.keys-grip 5/5: include held contact, orientations, real-night examples and selected model-outline checks (opener, lighter, keys, rough and film). Static outline checks are not animation or visual verification.
- hands.b12367-shop 44/44: both controller sides for 18 menu items plus four seat fixtures each, seed 1987. A buy press is supplied, then the original test waits for service and sleep. Starting at approach it checks tracking, holder, arm, head, hands and felt each tick; skin, grip and blend while held; seat after closure; release and final sleep, origin and 3-D displacement. The 44 SERVED rows total 7,109 held ticks, 6,845 with thumb readings, zero lost or wrong counts, 26 generic rows. Maxima: skin 3.083 mm (right darts), thumb 7.977 mm (left quarters), final displacement 1.09 mm (left clippers), wrist 542.182 mm (right extinguisher). Release height is not final error: only floor releases have a drop-height limit; right darts dropped from 12.02 mm on the table.
- flare.log: one targeted original shop.servedreach floor pinch passed; 16 unselected, not passes. On the right the flare after a camera was held 323/400 ticks with the named take and 321/400 fingers-only, 317 and 315 fully closed, respectively. The across-body left hand held it **0/400**; that diagnostic is printed, not required. This is not two-handed success at this location.

## Limits and history

STATED from the tested code: the bench's “table's own” means radius and half-height within 1 mm, not identical geometry (tools/lib/gate-hands.ts, src/hands/fake-table.ts, src/hands/table-port.ts). The card uses 32/0.4 mm rather than 31.75/0.15 and lacks flatHalf; roll lacks rollHalf. src/hands/bench.ts checks wrist, knuckle and fingertip spheres against each other and a head sphere; felt checks exclude points outside the radius or more than 40 mm below. Missing shape/pose can read as zero depth. Thumb readings exclude blending and the original gate does not reject a missing reading. These checks do not prove no intersection with every other prop or the full rendered mesh.

The gate's dice route holds one die. Even the two SERVED dice rows check bought.1, not its mate. They cannot establish the paired-die repair; tests/B15011 is separate and not run here. Inspection is not using each item, paying, or completing every move with every input. No inference about seated #66, controller hardware, all collisions or overall readiness.

History: B14783 report 75946b86a on e3d4a7570 already recorded a passing original gate; this C gate's JSON blob is identical. Its probes and seated failures were not rerun. One attempt each here on C. Separate sparse worktree, fresh external archive copy verified (15 SHA-256 entries, 16 Git blobs, 14 keys). Install 87141 estimate/cap 60/120 s; gate 77948 30/60 s; focus 77111 360/720 s; flare 78393 90/180 s. Free space exceeded 5 GiB before each; logs include job preflights. Test outputs originally outside the worktree, copied byte-for-byte.

```sh
npm run hands -- --out /home/user/workspace/B15030/out/hands.json
node_modules/.bin/vitest run --project unit tests/hands.grips.test.ts tests/hands.b12367-grips.test.ts tests/hands.padgrips.test.ts tests/hands.keys-grip.test.ts tests/hands.b12367-shop.test.ts --maxWorkers=2 --reporter=verbose --no-color
node_modules/.bin/vitest run --project unit tests/shop.servedreach.test.ts -t 'a flare after a camera: the made-up' --reporter=verbose --no-color
```
