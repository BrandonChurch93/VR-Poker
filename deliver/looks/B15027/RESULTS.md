# B15027 · A paid stack belongs to the pot, not to the betting hand

MEASURED: at E-up, retreat peak fell from 746.208 to 559.999 mm. The next button-up's largest wrist step fell from 181.000 to 36.66651 mm. B9.01, the grip, the pot return and the next human turn survived. This is an independent post-ante test, not a replay or closure of the exhausted B15013 setting.

- Base 0400f69da12acf40f970f99134dcc52422129481, mouse blob 6d6b12ddfe3e02775a6b699b8b3537fb9dcd289a.
- Product f42a9d96568a44f41b21179fece615fab10a3b78, mouse blob 44220bf9f4b9afbdf77e163d503a8c1f4b0990bd.
- Same test blob bd31bca101e86b2ba946985f8af3d10038b1ebee in runs 55818 (before) and 99651 (after). Run 13780 first found that the mouse selected the other free hand on press. The test now verifies the real active grip against the exact selected stack each tick rather than predicting the side from its initial x coordinate. No timing, aim, geometry, speed or length assertion was relaxed. Three attempts used. Do not repeat this probe.

## Input and measurement

Seed 1987, live night.later, autoplay off, room.v1 16:9, sound manifest read, game at 60 Hz. All points in the camera bounds. Mouse events alone: take stack.You.14 on the left, bend the drag across the betting line, let go. The player pays once. At tick 958 Sal is dealing and the top stack is that same paid stack. It now has null owner. Aim at the top, E, aim again, button down, then release E still gripping. No aim change through opening and recovery.

The test measures the source and world separately at every step against each one's matching head displacement from stillInputs. The reference arm length is SLEEVE.upperArmM + SLEEVE.forearmM, not the arm plus the grasp offset. Measured maximum difference between the transformed attachment and stack centre during retreat was 0.000075 mm or less. No rendering, physical headset test, audio decode or speaker check.

## Before and after log

Pairs below are base → fixed. Both wrists were sampled; peak lengths agree in input and world at the shown precision. Times are simulation ticks, lengths and steps in mm.

| Phase | Start | Peak arm | Peak tick | Peak world step | Held pot samples |
|---|---:|---:|---:|---:|---:|
| Own pickup | 416 | 559.999066 → 559.999066 | 481 → 481 | 36.11919 → 36.11919 | — |
| Pay | 598 | 559.999047 → 559.999047 | 622 → 622 | 36.66651 → 36.66651 | — |
| E down | 1004 | 559.752860 → 559.752860 | 1063 → 1063 | 11.94409 → 11.94409 | 0 |
| Close | 1110 | 413.822869 → 413.822869 | 1139 → 1139 | 36.66645 → 36.66645 | 27 |
| E up | 1170 | 746.208094 → 559.999067 | 1208 → 1198 | 26.97000 → 26.97000 | 60 |
| Button up | 1230 | 559.999051 → 559.999052 | 1230 → 1275 | 180.99964 → 36.66651 | 27 |
| Recovery | 1290 | 482.781824 → 482.781575 | 1290 → 1290 | 1.78075 → 1.77828 | 0 |

Both runs: initial lean 433.110 mm, grip lean 449.99995 mm, head home by end of retreat. The one money.take.pot event and B9.01 set-off tick were 1143, with a non-silent line play on start. One continuous grip, outside the 125 mm disc at 1172, back inside unheld at 1288. Throughout the paid-pot interval the exact stack remains in potOf with null owner, pot four tens and player nineteen, view $40/$190. One ante paid. Sal/open_round through the button-up phase; You/turn by 1890.

## Change and checks

The source already projects the opening wrist. Before that, the held pot stack had no wager stroke to trigger the final speed-aware projection while sitting back. Reuse the carry shape already read for clearance and include an explicitly unowned stack in that projection at normal mouse settings. This is a shape/owner check, not an ID or a larger reach. It does not widen desktopStack, select a different grab, change the table or issue a payment. A player-owned or opponent-owned stack does not satisfy the new condition. No protected-opponent route was replayed.

MEASURED final product checks from the sparse tree (repo unit testTimeout 30000 ms, maxWorkers 1; no reference setup):

- 99651: tests/B15027 and tests/hands.mouse-drag-ante.test.ts, 4/4 pass. Includes own-money pay, cancel and carrying over the glass.
- 58305: tests/hands.mouse-drink.test.ts, tests/table.mousepourback.test.ts and tests/hands.qa5-pour.test.ts, 14/14 pass. Donnie's glass gained 32.57193 mL as on base, C2.12 and no change to the player's ante turn.
- 23322: focused strict TypeScript exit 0, including mouse.ts and both B15022 and B15027 probes, using the tsconfig compiler options explicitly with --ignoreConfig for a file list.

The empty tests were measured on base and on the subsequently rejected bottle candidate, not replayed a fourth time. B15022 records those runs and the separate open whiskey issue. No full suite or deployed-site claim.
