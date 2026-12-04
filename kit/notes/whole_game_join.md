# The whole-game join (`agent/whole-game`)

Written by the builder `/root/whole_game_joiner` on Dec 4, 2026. This branch is every built unit merged together so the whole game is seen and tested in one place. It is not `main` and nothing here is a join until the lead says so.

Labels: MEASURED (run here and read), STATED (someone or something says so), UNKNOWN.

## Stage 1: the merges

Start: `origin/main` at `fc7c1554`. One merge commit each, in the order given, each of the commit the lead named.

| # | Unit | Commit merged | Merge commit | Conflicts |
| --- | --- | --- | --- | --- |
| 1 | `agent/world-light-m193` | `d48e7977` | `b735b49e` | none |
| 2 | `agent/blender-table` | `c40998ad` | `60e1c47d` | none |
| 3 | `agent/blender-hands` | `d8744bc0` | `3bdc10e4` | none |
| 4 | `agent/shop-unit` | `53b84f12` | `7fef7e24` | 1 file |
| 5 | `agent/scene-sal-body` | `ea57e34b` | `3b7b03d1` | 3 files |
| 6 | `agent/scene-vince` | `fa8d731b` | `3c550740` | none |
| 7 | `agent/scene-donnie` | `055b142f` | `c79b837c` | 1 file |
| 8 | `agent/ui-words-phase7` | `24c600b7` | `8ccb6588` | none |
| 9a | `agent/phase7-gate-and-readme` | `92cdd04c` | `24b8f6c4` | 2 files |
| 9b | `agent/phase7-filming-doc` | `584cb62b` | `8e4ac13e` | none |

All MEASURED (`git log`). `npx tsc --noEmit` exit 0 after every merge from 5 on (MEASURED).

### Branches that have moved past the commit named (MEASURED, `git fetch` at the end of Stage 1)

- `agent/blender-table`: named `c40998ad`, tip now `b95384a4`. Not merged.
- `agent/blender-hands`: named `d8744bc0`, tip now `e9c64dd0`. Not merged.
- `agent/ui-words-phase7`: named `24c600b7`, tip now `4e959816`. Not merged.
- `main`: this branch starts at `fc7c1554`, `origin/main` is now `af0b5f20`. Not merged.

### Every conflict and how it was settled

1. Merge 4 (shop), `src/scenes/room/room.ts`, `stepRadio`. The room (main, Join 50) had added guards against not-a-number values at the top of the function; the shop had added, at the same place, the block that drops the radio's piece while Donnie's tape plays (`world.shop.boomboxPlaying`). Two units meet: both kept, the guards first, then the shop's block.
2. Merge 5 (Sal's body), `src/scenes/table/draw.ts`. The table unit had rewritten the draw loop (its built glb, sanitized poses, pre-allocated instances, the card atlas); Sal's unit had, in the old loop, placed Sal's own fan of cards and his glass while he sips (`salPropPoses`, `readHoldLPose`). Two units meet inside the table's folder: the table's loop is the base, and Sal's prop poses are carried into it. The liquid in Sal's tilted glass keeps Sal's rule (the column stays on the glass's axis) with the table's width and its lift over the thick glass base.
3. Merge 5, `src/scenes/table/glass.ts`, imports only. Union of both.
4. Merge 5, `src/scenes/table/index.ts`. Imports: union. Both kept: the table's `safeVec3` and Sal's `syncSalFan`; `syncSalFan` is called with the table's `safeTick`.
5. Merge 7 (Donnie), `tests/scene.sal.loading.test.ts`. Vince's branch and Donnie's branch had each taken its own man out of the line that checks "this man's scene gives no drawer". With both merged no man is left in it, so the line now checks that both scenes do give one. Said plainly: this is one assertion of a test rewritten by the join.
6. Merge 9a (gate and README), `README.md`. The README unit's text wins. The hands unit had added a "Headset status" note about the pinch distances; it is kept as one more line under UNKNOWN.
7. Merge 9a, `src/core/systems.ts`, imports only. Kept both: `soundingSpanOf` (gate branch) and `shopSystem` (shop).

### Changes that merged with no conflict but reach outside a unit's own folders (MEASURED, `git diff`)

- Sal's body branch changes ten smoke numbers in `config/look.json` (`smoke.sheet.fromY`, `acrossM`, `density`, `wisp`; `smoke.threads.fromM[1]`, a new `driftM`, `highM`, `widthM`, `swayM`, `wavesPerM`, `density`, `segments`) and rewrites `src/world/smoke.ts` (Sal's Call 251, cigar smoke). The light builder's branch did not touch these lines, so git merged them with no conflict and they are kept, because Sal's cigar smoke code reads them. Rule 9 of this task gives `config/look.json` to the light builder: the lead should know these numbers are Sal's, not the light builder's.
- Sal's body branch also touches `src/ui/placer.ts` (caption clear of the cards), `src/scenes/room/shapes.ts` (smoke thread starts at Sal's cigar tip), `package.json` (`sal:built`), and `src/scenes/table/cards.ts`.
- The shop branch touches `config/showcase.json`, `src/core/*`, `src/game/system.ts`, `src/sound/system.ts`, `src/talk/*`, `src/scenes/sal/puppet/system.ts`.
- The hands branch added a section to `README.md` (see conflict 6).
