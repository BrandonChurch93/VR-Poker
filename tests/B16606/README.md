# Single quarter landings

Base 2f16a2aa3622615c021ce373d4ef43791072f4b3, lead/join-b16602. Baseline regression 7df0aac67c0011ebe860f9894dfd632186b60397. Final run on that commit with this branch's changes to src/sound/things.ts, src/sound/quarter.ts and tests/B16606/quarter.test.ts.

| Start | Estimate / hard cap | Growth allowance | Free before (bytes) | Wall and exit |
| --- | --- | --- | ---: | --- |
| 1 filtered depth-one fetch, branch, detached archive | 90 / 180 s | 500 MiB | 18124496896 | 3.013 s, 0 |
| 2 red | 45 / 90 s | 150 MiB | 17968103424 | 25.845 s, 1 |
| 3 patched and adjacent stock | 120 / 240 s | 400 MiB | 17968001024 | 49.232 s, 0 |

The detached archive under out/ verified against manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 checks including the 14 pictures. Existing dependencies. No tests run after start three. Full typecheck left to the joined host because the sparse checkout lacks some stock imports.

In red.log, three failing tests had no sound at a glass, felt or wood landing. Two man-impact controls passed. The glass landing point was [0.2251161, 0.825, 0.3249523], not the retired object's centre [0.2251161, 0.8508241257503218, 0.3249523]. In final.log the one play at tick 1758 uses the landing point. Felt at tick 1739 also matches. A single and a handful at Donnie each keep their one existing play at 1756, despite the later floor contacts.

The final tests require the exact felt row as well as the glass row. The initial four-drop assertion expected three distinct ranks. Those measured speeds (1.86 and 4.16 m/s) all target the hardest rank under the existing 2 m/s full-force rule, so the final test requires both eligible ranks without repeats and checks each pool. A new 0.4 m/s two-hand control exercises the softest rank and both impacts. The six new tests and unchanged hands.mouse-drop, table.quarter-flight, shop.made and sound.things all passed: 64/64. These are simulation and log observations, not a listening or headset assessment.
