# B14757 — Full-night, clip and contact checks

MEASURED: original first parent b97633f7cc0f7a36bbd3d3faf1212b8134a8ce0a against 89fd02bb8188027a36b78f6c3de1671979faebee tree 66f538769584bf6612109c292039eac122cff837. Both git status --porcelain outputs empty before and after. See B14757-guard.md for the exact harness identity, unchanged B4187 parent failure and join pass, typecheck, and independent matrix tests.

MEASURED: all four pose digests identical, covering each tier's 5,190 steps in 143 clips and 71,057 seed-2 night.first draws with list read. Traversal includes the two matrices, local TRS, visibility, child counts and morph values as unrounded doubles. No image, headset, or speed inference. All 28 joined contact tests passed; 43 printed MEASURED lines were identical to d4e5056. No test source, threshold or timing changes.

## Reproduction and output

From each indicated checkout in out/work/pose-join-B14752:
```sh
# before
set -eo pipefail
for tier in film rough; do node --import tsx out/work/digest.ts $tier 2>&1 | tee ../before-$tier.log; done
# joined
set -eo pipefail
for tier in film rough; do node --import tsx tests/sal-pose-cost/digest.ts $tier 2>&1 | tee ../joined-$tier.log; done
../../../../node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/men.drawseats.test.ts tests/scene.sal.{wrist,b1000-rest-hand,b1197-cut-sip,sip-glass,handsteps}.test.ts 2>&1 | tee ../joined-contacts.log
# enclosing scratch path
for t in film rough; do cmp before-$t.log joined-$t.log; cmp joined-$t.log candidate-$t-2.log; done
diff -u <(rg 'MEASURED' candidate-contacts.log) <(rg 'MEASURED' joined-contacts.log)
```

Original SHA-256 and output, ANSI removed from printed test log:
```
c2a0f3dbb2962bf3cd02fa55ecc2911d00689510c292b0b8a9f11d53123db6fd  before-film.log
film 143 clips 5190 268162c2416eff4d1763fe45a5bd9b63599540402419b29833bac985fb80c27d
film night.first 71057 3a740475ff50885337ca537e0c61d4887574569341fad2368df851bba47d7a15
17be47e768aa8785f998e2d2da51ad8cc4540611c4f9f149413aeebc2c86cb9b  before-rough.log
rough 143 clips 5190 fb9dc70c81b03d807c15ae5c50791b584f459ff8ae400620290fa114c6af0ea3
rough night.first 71057 d42b2ce4ca7a7457041abeb07165f91c76ed4ab49e59ddfcf7a64dfd98d0ec0e
c2a0f3dbb2962bf3cd02fa55ecc2911d00689510c292b0b8a9f11d53123db6fd  joined-film.log
film 143 clips 5190 268162c2416eff4d1763fe45a5bd9b63599540402419b29833bac985fb80c27d
film night.first 71057 3a740475ff50885337ca537e0c61d4887574569341fad2368df851bba47d7a15
17be47e768aa8785f998e2d2da51ad8cc4540611c4f9f149413aeebc2c86cb9b  joined-rough.log
rough 143 clips 5190 fb9dc70c81b03d807c15ae5c50791b584f459ff8ae400620290fa114c6af0ea3
rough night.first 71057 d42b2ce4ca7a7457041abeb07165f91c76ed4ab49e59ddfcf7a64dfd98d0ec0e
4df536c0abf8e2643234158f1f74844a6619e954d9899587d8e13c16d21d594c  joined-contacts.log
fd04bb9e21467260e2e08cc362ec58a59d2e6c088555b0d65fb5ad1208af6c68  joined/tests/men.drawseats.test.ts
3a5af6abf2476d2ae888876f7123514e12d09d88e7578ae41cfd2d977622ca10  joined/tests/scene.sal.wrist.test.ts
1a9b03a9cc7e1bd95b68825e63e48d067edfd4d4b84e37ddaa6507b40a264446  joined/tests/scene.sal.b1000-rest-hand.test.ts
410f8174145018d11a194f0e6cbd19c1ffb4f27d798dfed65087832615748b2e  joined/tests/scene.sal.b1197-cut-sip.test.ts
0e94013043bb85c74dfb0f5f4e59f8b59fe039d125cbbccc7f2b4b82f6833896  joined/tests/scene.sal.sip-glass.test.ts
31981b625f9f29b02e5ca6e428ea3c50cf99d675a1dc2635874ade0c65fbf3b4  joined/tests/scene.sal.handsteps.test.ts

 RUN  v4.1.12 /home/user/workspace/posejoin/out/work/pose-join-B14752/joined

 ✓  unit  tests/scene.sal.sip-glass.test.ts (5 tests) 32146ms
     ✓ tracks pickup/hold/return with 0.00 mm jump, sane tilt, and zero face/cigar/table-rim clipping on film and rough  7298ms
     ✓ renders glass.Sal and its liquid in holds.L during sip.1..3 and back at table rest on return and idle  7473ms
     ✓ B1288 (3) & (4): sip hand hides neither eye from the seat at fills 0.80/0.50/0.35/0.20, and idle/non-sip left hand has 0 points > 2 mm inside standing glass  3521ms
     ✓ B1328 (2) & B1344 (3) [film]: left arm clears standing glass and right arm clears roll/stack (0 steps > 2 mm across all 143 clips), keeping grab marks  8178ms
     ✓ B1328 (2) & B1344 (3) [rough]: left arm clears standing glass and right arm clears roll/stack (0 steps > 2 mm across all 143 clips), keeping grab marks  5672ms
stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > film: deal, gather, pull in the pot, push the pot all yield <= 60 mm/tick and 0 left-early from the clips' own keys
MEASURED Sal HandSteps [deal v0 #0]: touchDist=24.2mm longest=48.5mm dur=1.47s gap=5.00s overrun=0.00s
MEASURED Sal HandSteps [deal v1 #10]: touchDist=24.2mm longest=48.5mm dur=2.60s gap=5.00s overrun=0.00s
MEASURED Sal HandSteps [deal v2 #19]: touchDist=24.2mm longest=48.3mm dur=2.08s gap=5.00s overrun=0.00s
MEASURED Sal HandSteps [deal the draw v0 #2/3]: touchDist=24.2mm longest=46.4mm dur=1.45s gap=3.50s overrun=0.00s
MEASURED Sal HandSteps [dealer draws v0 #1/2]: touchDist=24.2mm longest=41.1mm dur=1.28s gap=3.50s overrun=0.00s
MEASURED Sal HandSteps [gather v0 #0/20]: touchDist=145.1mm longest=36.8mm dur=1.25s gap=2.00s overrun=0.00s
MEASURED Sal HandSteps [pull in the pot v0]: touchDist=213.2mm longest=47.2mm dur=1.20s gap=2.50s overrun=0.00s
MEASURED Sal HandSteps [pull in the pot v1]: touchDist=192.8mm longest=43.9mm dur=1.03s gap=2.50s overrun=0.00s
MEASURED Sal HandSteps [pull in the pot v2]: touchDist=213.2mm longest=47.2mm dur=1.13s gap=2.50s overrun=0.00s
MEASURED Sal HandSteps [push the pot v0]: touchDist=219.2mm longest=48.0mm dur=1.30s gap=2.50s overrun=0.00s
MEASURED Sal HandSteps [slide stacks back v0]: touchDist=219.2mm longest=48.0mm dur=1.30s gap=2.50s overrun=0.00s
MEASURED Sal HandSteps [take stacks back v0]: touchDist=181.5mm longest=47.5mm dur=1.47s gap=2.50s overrun=0.00s
MEASURED Sal HandSteps [ante v0]: touchDist=6.0mm longest=44.9mm dur=1.08s gap=0.50s overrun=+0.58s
MEASURED Sal HandSteps [ante v1]: touchDist=6.0mm longest=46.0mm dur=1.38s gap=0.50s overrun=+0.88s
MEASURED Sal HandSteps [ante v2]: touchDist=6.0mm longest=44.9mm dur=1.02s gap=0.50s overrun=+0.52s
MEASURED Sal HandSteps [bet v0]: touchDist=6.0mm longest=44.9mm dur=1.08s gap=1.00s overrun=+0.08s
MEASURED Sal HandSteps [bet match-keys v0]: touchDist=6.0mm longest=44.9mm dur=1.08s gap=1.50s overrun=0.00s
MEASURED Sal HandSteps [call v0]: touchDist=6.0mm longest=46.1mm dur=0.98s gap=1.00s overrun=0.00s
MEASURED Sal HandSteps [call v1]: touchDist=6.0mm longest=47.4mm dur=1.12s gap=1.00s overrun=+0.12s
MEASURED Sal HandSteps [call v2]: touchDist=6.0mm longest=46.0mm dur=1.18s gap=1.00s overrun=+0.18s
MEASURED Sal HandSteps [raise v0]: touchDist=6.0mm longest=45.0mm dur=1.05s gap=1.00s overrun=+0.05s
MEASURED Sal HandSteps [raise v1]: touchDist=6.0mm longest=46.1mm dur=0.98s gap=1.00s overrun=0.00s
MEASURED Sal HandSteps [raise v2]: touchDist=6.0mm longest=46.0mm dur=1.18s gap=1.00s overrun=+0.18s
MEASURED Sal HandSteps [fold v0]: touchDist=412.5mm longest=43.4mm dur=1.08s gap=1.00s overrun=+0.08s
MEASURED Sal HandSteps [fold v1]: touchDist=412.5mm longest=41.2mm dur=0.87s gap=1.00s overrun=0.00s
MEASURED Sal HandSteps [fold v2]: touchDist=412.5mm longest=41.2mm dur=0.87s gap=1.00s overrun=0.00s
MEASURED Sal HandSteps [top_up v0]: touchDist=18.6mm longest=52.7mm dur=0.93s gap=1.00s overrun=0.00s

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole film seed 2: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60
MEASURED Sal deal (hand.whole film seed 2): moves=27, noSteps=0, leftEarly=0, over30AtTouch=0, over60=0, longest=49.2mm, maxTouch=21.6mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole film seed 5: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60
MEASURED Sal deal (hand.whole film seed 5): moves=27, noSteps=0, leftEarly=0, over30AtTouch=0, over60=0, longest=49.3mm, maxTouch=21.6mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole film seed 9: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60
MEASURED Sal deal (hand.whole film seed 9): moves=30, noSteps=0, leftEarly=0, over30AtTouch=0, over60=0, longest=49.3mm, maxTouch=22.5mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole rough seed 2: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60
MEASURED Sal deal (hand.whole rough seed 2): moves=27, noSteps=0, leftEarly=0, over30AtTouch=0, over60=0, longest=49.2mm, maxTouch=21.6mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole rough seed 5: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60
MEASURED Sal deal (hand.whole rough seed 5): moves=27, noSteps=0, leftEarly=0, over30AtTouch=0, over60=0, longest=49.3mm, maxTouch=21.6mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole rough seed 9: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60
MEASURED Sal deal (hand.whole rough seed 9): moves=30, noSteps=0, leftEarly=0, over30AtTouch=0, over60=0, longest=49.3mm, maxTouch=22.5mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole film seed 2: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60
MEASURED Sal play moves (hand.whole film seed 2): moves=2 (ante=1, call=1), noSteps=0, leftEarly=0, over60=0, longest=48.4mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole film seed 5: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60
MEASURED Sal play moves (hand.whole film seed 5): moves=7 (ante=1, raise=2, call=4), noSteps=0, leftEarly=0, over60=0, longest=48.4mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole film seed 9: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60
MEASURED Sal play moves (hand.whole film seed 9): moves=3 (ante=1, call=2), noSteps=0, leftEarly=0, over60=0, longest=47.3mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole rough seed 2: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60
MEASURED Sal play moves (hand.whole rough seed 2): moves=2 (ante=1, call=1), noSteps=0, leftEarly=0, over60=0, longest=48.4mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole rough seed 5: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60
MEASURED Sal play moves (hand.whole rough seed 5): moves=7 (ante=1, raise=2, call=4), noSteps=0, leftEarly=0, over60=0, longest=48.4mm

stdout | tests/scene.sal.handsteps.test.ts > B572 (2): Sal HandSteps giver (deal, gather, pot) > hand.whole rough seed 9: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60
MEASURED Sal play moves (hand.whole rough seed 9): moves=3 (ante=1, call=2), noSteps=0, leftEarly=0, over60=0, longest=47.3mm

 ✓  unit  tests/scene.sal.handsteps.test.ts (14 tests) 180502ms
     ✓ film: deal, gather, pull in the pot, push the pot all yield <= 60 mm/tick and 0 left-early from the clips' own keys  439ms
     ✓ hand.whole film seed 2: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  26022ms
     ✓ hand.whole film seed 5: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  20042ms
     ✓ hand.whole film seed 9: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  16163ms
     ✓ hand.whole rough seed 2: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  14689ms
     ✓ hand.whole rough seed 5: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  16940ms
     ✓ hand.whole rough seed 9: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  17457ms
     ✓ hand.whole film seed 2: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  11969ms
     ✓ hand.whole film seed 5: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  12363ms
     ✓ hand.whole film seed 9: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  10523ms
     ✓ hand.whole rough seed 2: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  10756ms
     ✓ hand.whole rough seed 5: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  10965ms
     ✓ hand.whole rough seed 9: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  9995ms
 ✓  unit  tests/scene.sal.wrist.test.ts (3 tests) 3657ms
     ✓ enforces anatomical wrist limits across deal.1..3, deal-the-draw.3, sip.1..3, laugh.1, and idle.2 on both tiers  1124ms
     ✓ eliminates wrist-cuff swallow and hand-in-hand mesh penetration across every step of deal.3, deal.2, deal-the-draw.3, sip.3, and laugh.1  1957ms
     ✓ preserves caption clearance (headBox + placeCaption) and builtCigarTip tracking across deal.3, sip.3, laugh.1, and rest  574ms
 ✓  unit  tests/scene.sal.b1000-rest-hand.test.ts (2 tests) 2631ms
     ✓ has 0 skinned R-hand vertices > 2 mm inside money.Sal stacks or under the table top on rough and film  1441ms
     ✓ B1038 (4): way INTO idle-at-the-table.1@0 from actions arcs over money.Sal with 0 ticks > 2 mm inside piles on rough and film  1187ms
stdout | tests/men.drawseats.test.ts > rough: every replacement comes off the correct hand for its seat, once, and none for a pat
MEASURED rough 24 releases, 660 steps of recovery. Max mm: touch, card, wrist, release, recovery 24.219 48.727 58.552 6.998 56.992 Donnie/1 step 4 hand_L

stdout | tests/men.drawseats.test.ts > film: every replacement comes off the correct hand for its seat, once, and none for a pat
MEASURED film 24 releases, 660 steps of recovery. Max mm: touch, card, wrist, release, recovery 24.219 48.727 58.552 6.998 56.992 Donnie/1 step 4 hand_L

 ✓  unit  tests/men.drawseats.test.ts (2 tests) 3291ms
   ✓ rough: every replacement comes off the correct hand for its seat, once, and none for a pat  1596ms
   ✓ film: every replacement comes off the correct hand for its seat, once, and none for a pat  1693ms
stdout | tests/scene.sal.b1197-cut-sip.test.ts > B1197 (1): Sal cut-sip carry-home sets glass.Sal down before eviction (<= 60 mm, <= 15 deg) > seed 2 tick 68788 (sip.3 prev=24, evicted after 9 steps): glass.Sal step <= 60 mm and <= 15 deg
MEASURED B1197(1) seed 2 tick 68788 (sip.3 prev=24, evicted after 9 steps): maxGlassMm=52.19mm@228, maxGlassDeg=6.31deg@232

stdout | tests/scene.sal.b1197-cut-sip.test.ts > B1197 (1): Sal cut-sip carry-home sets glass.Sal down before eviction (<= 60 mm, <= 15 deg) > seed 5 tick 50472 (sip.1 prev=27, evicted after 13 steps): glass.Sal step <= 60 mm and <= 15 deg
MEASURED B1197(1) seed 5 tick 50472 (sip.1 prev=27, evicted after 13 steps): maxGlassMm=55.61mm@252, maxGlassDeg=7.42deg@212

 ✓  unit  tests/scene.sal.b1197-cut-sip.test.ts (2 tests) 790ms

 Test Files  6 passed (6)
      Tests  28 passed (28)
   Start at  20:47:13
   Duration  234.97s (transform 7.77s, setup 0ms, import 10.68s, tests 223.02s, environment 1ms)
```
