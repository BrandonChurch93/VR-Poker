# B14864 — dealt cards move during the empty reach

MEASURED on 73af26c1c3928309fb5a46fdb5fb48cbc3055fa1, game 802f114e207b3ee382032ad9355de4de2dd112cf. Run `node --import tsx tests/dealt-drift-b14864/pickup.ts`. This standalone diagnostic intentionally returns 1 on the original fault. It is not a passing release check.

The control and press replay 18969b4078690d7543cae372980b5bdd996238a1 through pointing at the laminated card, with a real mouse ante, no order or turn of the card. Both start the inspection at tick 1703, at the player's turn. The only control difference is omitting the button at 1749. Neither the original test nor the table was edited.

- Hover only: no contacts, no holds, five peak offsets of 0 m through 1851.
- Press: source input 1749 already queues the right hand for house_card. Its saved reach starts with a 12-tick leg and a 30 mm lift; the lean is zero. The button starts a reach, not an immediate hold.
- Both dealt cards enter the right palm's forward push envelope on world tick 1758. Table byX/byZ match the measured grip point. Card.3 first moves at 1758, card.6 at 1759. Both finish moving by 1764. The first grip and motion of the house card are at 1765. Both playing cards first sleep away from home at 1770, displaced 23.778853 and 23.480452 mm. Their home points stay fixed.

On this game tree, src/hands/sources/mouse.ts:6514 sends the ordinary grab. At :3012 and :2772 flat neighbors are not standing obstacles. At :3061 the authored grasp is 32.427 mm across, under the 50 mm trigger. At :3203 the source chooses the direct leg. At :6822 the pending printed tap bounds the wrist on the arm as it descends. The table at src/scenes/table/index.ts:917 and queries.ts:1269-1325 sees a genuine moving empty grip point, not the held menu colliding with a row. The table contract permits pushes of loose cards. A change to home, sleep, the collider or the solver would address the wrong cause.

Verification on the same clean commit: types.log exit 0. checks.log records 49 unit passes (rideover 9, hand-arrives 17, table physics 5, mouse contact 18) and a clean rough shader result. The combined job timed out at 600 seconds before film reported (exit 124). shaders64.log records both tiers passing independently in 207.21 seconds, with 142/71 rough and 216/108 film programs compiled/linked, no GL, shader or shader-console errors. The inlineDynamicImports deprecation warning remains.

UNKNOWN: physical headset behavior or real skin contact. This measures the desktop and the game's palm envelope, not a mesh collision or any later purchase, held Back, chain, fuse or return. No attempt on B14825, #66 or #141.
