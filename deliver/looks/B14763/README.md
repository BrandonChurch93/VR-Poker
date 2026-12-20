# B14763 · Cash at the fingertips

Measured on the B14762 lift, not a quality review. The source-only change is af4e559e4d7972e1eb84688bc80b38f4c74e6fb9. Apply it to the lift for these results: before tree b6539fdfdf769d123a795a5c653c02a7bd2ca7b5; after tree f3ab9a60d6026007b6c16842ff05bab055600c82. No change to table paths, poker, clock, audio or existing tests.

For both rigs, the player takes the highest loose stack, throws it off the corresponding side and rests. The setup is night.later, 1987, autoplay, 1700 ticks, sound list read (772 items, 635/657 timed lines, 597 word-time rows kept). Checks use the seated puppets, not a render. The joint distances below are from index_3_R to the centre of the moving ten; skin counts use its actual oriented 134 × 6 × 63 mm box.

| Stock check, rough and film | Left / Vince | Right / Donnie |
|---|---:|---:|
| Exit stamp / release / pickup | 1081 / 1152 / 1186 | 1127 / 1207 / 1243 |
| pathT0 / final held / landed | 1231 / 1232 / 1262 | 1282 / 1283 / 1323 |
| First look within 10 mm, before → after | none → 1224 | none → 1279 |
| First full puppet step within 0.1 mm, after | 1224 | 1280 |
| Nearest joint, mm, before → after | 3.000 → 3.000 | 144.582 → 13.000 |
| Held ticks with skin inside, before → after | 1227–1232 → 1227–1232 | none → 1282–1283 |
| Final index_3_R skin vertices inside, rough / film, after | 3 / 9 | 4 / 4 |
| Final hand triangles intersecting box, rough / film, after | 110 / 110 | 46 / 36 |
| Largest right wrist step in mm, before → after (bar 60) | 40.123 → 40.126 | 50.216 → 57.672 |
| Largest left wrist step in mm, registered, after | 12.283 | 7.731 |
| Held ticks with one visible table row | 47/47 | 41/41 |

The first underhand trial turned the shoulders too far on entry (94.049 mm) and the waiting knock cut off the finger. The second bounded the gaze to the incoming catch and held the final idle pose between body steps (14.000 mm joint gap, 56.672 mm wrist). The third retained the closer 13 mm joint placement and eased Vince's glance back to the player. Donnie's hand holds the last pose while the mandatory knock waits in his inbox; his gaze yields at 1281, his knock takes the next body step at 1284, and his line A6.08 starts at 1296. There is no overlap with a running action or line.

## Checks

- Run `node_modules/.bin/tsc --noEmit` and `node_modules/.bin/vitest run tests/handback-lift/contact.test.ts tests/men.handback.test.ts --maxWorkers=1` from the combined tree. TypeScript was clean. The two new registered-rig tests passed, including serialized seek, both wrists, replay, schedule, both throws, held-skin contact, inbox, glass and speech. The existing simultaneous and dealer cases passed (dealer 36 ticks, peak 55.723 mm).
- The existing test at tests/men.handback.test.ts:132 still fails: pickup to landing is 76 ticks on the left (80 on the right), not 180. It stops at the left equality. Exit stamps are table-input ticks; the corresponding world landing ticks minus one minus the stamps are 180 and 195. This motion change leaves that discrepancy untouched. No timing pass is claimed.
- The B14761 external probe (SHA-256 55acb92e8b4edb02dbaaf8b1b0ed8856efb9a0c6b73a018309b7f567a63dbff3) ran on clean before and after trees using `node_modules/.bin/tsx /path/to/probe.mts rough /tmp/rough.json` and likewise for film, stock mode. Each JSONL file here contains four summary rows (before/after × left/right), each followed by its tick samples. The SHA-256 of JSON.stringify of the sequence [t, where, heldBy, physical, rotation, launch, table, action, line] matches before and after on each side. Schedule and random stream hashes likewise match. The trace hash includes the changed look and pose; each replay matches its own run.
