# B14998 — three-way overlap on an open turn

Base 3e91f0f805d937ffd288424d32cac14f68062696. No gameplay change. The prior section 7 joined test lights a string beside the row and the pile while autoplay continues. This probe instead uses live hand input at the edge of the pot on a waiting player's turn. Buy and ante are presses; both grips, carrying the string and lighter, and the lighter trigger are controller samples. No position, turn, cards, or wallet is injected.

MEASURED in two.log: one $20 purchase at 5, $10 ante, $170 left and $40 in the pot. String held left, lighter right, one use at 2479 relayed 2480. One shop impulse and fourteen distinct light samples from usePieces (first appearances 2492–2589). No rendering. The impulse is not repeated for each light.

Jump tuple: ID, spot, first air tick during the six-tick impact window, peak rise in that window (m), maximum displacement throughout the observation including hand returns (m), first settled tick, final location, final distance from initial position (m). A later return by a man does not count as an initial jump.

- Two player cards, the player's roll and one pot stack in the air on 2481. The rises on the two cards were only 0.43 and 0.39 mm, the roll 2.21 mm and the pot stack 6 mm. No claim of visual prominence.
- The cards settled at home on 2672 and the roll on 2674. Vince's ante settled in the pot on 2489, 12.76 mm from its original position. The table contract in src/scenes/table/bought.ts:513–517 returns piles and row cards but leaves pot pieces where they land.
- Same five cards, bankroll, pot, actor and step 11 through tick 3678. Physical pot and bankroll values matched in two.log. No extra charge, move, or observed trade.

All runs used NO_COLOR=1 VRPOKER_REFERENCE_COPY=$PWD/out/B14998 timeout 250 node_modules/.bin/vitest run with the arguments below. Free disk 17 GiB. The safe Git tree copy passed 15 checksums and 14 key names.

1. one.log — tests/B14998/pot.test.ts. FAIL, first placement did not lift a pot stack; that first probe also counted later hand returns as flights.
2. two.log — tests/B14998/pot.test.ts tests/table.jolt.test.ts tests/shop.jolt.test.ts --maxWorkers=2. PASS 8/8 in 10.46s. Moved the held string to the overlap, restricted flight evidence to first six ticks and checked individual flashes and final positions.
3. final.log — tests/B14998/pot.test.ts. Further assertions included no cards_swapped, immediate simultaneous flight, pot disc and a follow-on check. FAIL after simultaneous flight checks: test used TABLE.potDiscRadius (undefined; TS2339). The source now references LINE.potDiscRadius as defined at src/scenes/table/layout.ts:54. No fourth run. Final strengthened test and follow-on commanded check UNKNOWN, not represented as passing.

Type check command: timeout 110 node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --resolveJsonModule --isolatedModules --types node,vite/client tests/B14998/pot.test.ts src/core/facts.d.ts. First probe passed, third probe TS2339 as noted. Corrected source SHA-256 6ca39c4c830a8adba19f371b2697a33eb37a7786ad0050ff611fdfb64cb387c4.
