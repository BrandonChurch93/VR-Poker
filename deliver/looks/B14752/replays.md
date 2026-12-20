# B14752 — Full clip and night comparison and contacts

MEASURED: e03585b1278a1b6aabddfa2b828984a2163917d5 and d4e5056a85843ca90501faa62fc2bcd97a036522 both clean before and after. Both original clip and night output files match byte for byte per tier, SHA-256 over unrounded Float64 values in traversal order, including local and world matrices before any harness refresh. Both replay the list-read night.first seed 2. This is pose data parity, not a rendered pixel comparison or proof for every possible game state.

Original setup and first startup errors: B4187.md. Successful runs from each worktree with ref=base or candidate:
```sh
set -o pipefail
for t in film rough; do node --import tsx tests/sal-pose-cost/digest.ts $t 2>&1 | tee ../${ref}-$t-2.log || break; done
# From the enclosing scratch path:
for t in film rough; do cmp base-$t-2.log candidate-$t-2.log; done
```

## Original digest outputs and hashes

```
c2a0f3dbb2962bf3cd02fa55ecc2911d00689510c292b0b8a9f11d53123db6fd  base-film-2.log
film 143 clips 5190 268162c2416eff4d1763fe45a5bd9b63599540402419b29833bac985fb80c27d
film night.first 71057 3a740475ff50885337ca537e0c61d4887574569341fad2368df851bba47d7a15
17be47e768aa8785f998e2d2da51ad8cc4540611c4f9f149413aeebc2c86cb9b  base-rough-2.log
rough 143 clips 5190 fb9dc70c81b03d807c15ae5c50791b584f459ff8ae400620290fa114c6af0ea3
rough night.first 71057 d42b2ce4ca7a7457041abeb07165f91c76ed4ab49e59ddfcf7a64dfd98d0ec0e
c2a0f3dbb2962bf3cd02fa55ecc2911d00689510c292b0b8a9f11d53123db6fd  candidate-film-2.log
film 143 clips 5190 268162c2416eff4d1763fe45a5bd9b63599540402419b29833bac985fb80c27d
film night.first 71057 3a740475ff50885337ca537e0c61d4887574569341fad2368df851bba47d7a15
17be47e768aa8785f998e2d2da51ad8cc4540611c4f9f149413aeebc2c86cb9b  candidate-rough-2.log
rough 143 clips 5190 fb9dc70c81b03d807c15ae5c50791b584f459ff8ae400620290fa114c6af0ea3
rough night.first 71057 d42b2ce4ca7a7457041abeb07165f91c76ed4ab49e59ddfcf7a64dfd98d0ec0e
```

## Contact checks on candidate

MEASURED: 28/28 passed, no skips, original checks and pins. These are the named tests, not the full game suite. Paths include all seats and pat hands, wrist geometry, rail/stack, sip carrying and interruption, and table movement.
```sh
set -o pipefail
../../../../node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/men.drawseats.test.ts tests/scene.sal.{wrist,b1000-rest-hand,b1197-cut-sip,sip-glass,handsteps}.test.ts 2>&1 | tee ../candidate-contacts.log
```

Original SHA-256 and stdout/stderr (ANSI removed):
```
e945eaa0244ce108fd6c1c83e091b03f7826e2d68fd9dc5383178a4bd3f9e56c  candidate-contacts.log
fd04bb9e21467260e2e08cc362ec58a59d2e6c088555b0d65fb5ad1208af6c68  candidate/tests/men.drawseats.test.ts
3a5af6abf2476d2ae888876f7123514e12d09d88e7578ae41cfd2d977622ca10  candidate/tests/scene.sal.wrist.test.ts
1a9b03a9cc7e1bd95b68825e63e48d067edfd4d4b84e37ddaa6507b40a264446  candidate/tests/scene.sal.b1000-rest-hand.test.ts
410f8174145018d11a194f0e6cbd19c1ffb4f27d798dfed65087832615748b2e  candidate/tests/scene.sal.b1197-cut-sip.test.ts
0e94013043bb85c74dfb0f5f4e59f8b59fe039d125cbbccc7f2b4b82f6833896  candidate/tests/scene.sal.sip-glass.test.ts
31981b625f9f29b02e5ca6e428ea3c50cf99d675a1dc2635874ade0c65fbf3b4  candidate/tests/scene.sal.handsteps.test.ts

 RUN  v4.1.12 /home/user/workspace/posejoin/out/work/pose-join-B14752/candidate

 ✓  unit  tests/scene.sal.sip-glass.test.ts (5 tests) 33066ms
     ✓ tracks pickup/hold/return with 0.00 mm jump, sane tilt, and zero face/cigar/table-rim clipping on film and rough  7525ms
     ✓ renders glass.Sal and its liquid in holds.L during sip.1..3 and back at table rest on return and idle  7804ms
     ✓ B1288 (3) & (4): sip hand hides neither eye from the seat at fills 0.80/0.50/0.35/0.20, and idle/non-sip left hand has 0 points > 2 mm inside standing glass  4889ms
     ✓ B1328 (2) & B1344 (3) [film]: left arm clears standing glass and right arm clears roll/stack (0 steps > 2 mm across all 143 clips), keeping grab marks  8656ms
     ✓ B1328 (2) & B1344 (3) [rough]: left arm clears standing glass and right arm clears roll/stack (0 steps > 2 mm across all 143 clips), keeping grab marks  4188ms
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

 ✓  unit  tests/scene.sal.handsteps.test.ts (14 tests) 178782ms
     ✓ film: deal, gather, pull in the pot, push the pot all yield <= 60 mm/tick and 0 left-early from the clips' own keys  407ms
     ✓ hand.whole film seed 2: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  27846ms
     ✓ hand.whole film seed 5: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  23404ms
     ✓ hand.whole film seed 9: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  14423ms
     ✓ hand.whole rough seed 2: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  13334ms
     ✓ hand.whole rough seed 5: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  13378ms
     ✓ hand.whole rough seed 9: Sal's deal moves have 0 noSteps, 0 leftEarly, 0 over30AtTouch, 0 over60  11988ms
     ✓ hand.whole film seed 2: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  12830ms
     ✓ hand.whole film seed 5: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  12820ms
     ✓ hand.whole film seed 9: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  10669ms
     ✓ hand.whole rough seed 2: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  11412ms
     ✓ hand.whole rough seed 5: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  11863ms
     ✓ hand.whole rough seed 9: Sal's ante, bet, call, raise, fold, top_up have 0 noSteps, 0 leftEarly, 0 over60  12092ms
 ✓  unit  tests/scene.sal.wrist.test.ts (3 tests) 3789ms
     ✓ enforces anatomical wrist limits across deal.1..3, deal-the-draw.3, sip.1..3, laugh.1, and idle.2 on both tiers  1196ms
     ✓ eliminates wrist-cuff swallow and hand-in-hand mesh penetration across every step of deal.3, deal.2, deal-the-draw.3, sip.3, and laugh.1  2028ms
     ✓ preserves caption clearance (headBox + placeCaption) and builtCigarTip tracking across deal.3, sip.3, laugh.1, and rest  564ms
 ✓  unit  tests/scene.sal.b1000-rest-hand.test.ts (2 tests) 2864ms
     ✓ has 0 skinned R-hand vertices > 2 mm inside money.Sal stacks or under the table top on rough and film  1542ms
     ✓ B1038 (4): way INTO idle-at-the-table.1@0 from actions arcs over money.Sal with 0 ticks > 2 mm inside piles on rough and film  1319ms
stdout | tests/men.drawseats.test.ts > rough: every replacement comes off the correct hand for its seat, once, and none for a pat
MEASURED rough 24 releases, 660 steps of recovery. Max mm: touch, card, wrist, release, recovery 24.219 48.727 58.552 6.998 56.992 Donnie/1 step 4 hand_L

stdout | tests/men.drawseats.test.ts > film: every replacement comes off the correct hand for its seat, once, and none for a pat
MEASURED film 24 releases, 660 steps of recovery. Max mm: touch, card, wrist, release, recovery 24.219 48.727 58.552 6.998 56.992 Donnie/1 step 4 hand_L

 ✓  unit  tests/men.drawseats.test.ts (2 tests) 3196ms
   ✓ rough: every replacement comes off the correct hand for its seat, once, and none for a pat  1654ms
   ✓ film: every replacement comes off the correct hand for its seat, once, and none for a pat  1540ms
stdout | tests/scene.sal.b1197-cut-sip.test.ts > B1197 (1): Sal cut-sip carry-home sets glass.Sal down before eviction (<= 60 mm, <= 15 deg) > seed 2 tick 68788 (sip.3 prev=24, evicted after 9 steps): glass.Sal step <= 60 mm and <= 15 deg
MEASURED B1197(1) seed 2 tick 68788 (sip.3 prev=24, evicted after 9 steps): maxGlassMm=52.19mm@228, maxGlassDeg=6.31deg@232

stdout | tests/scene.sal.b1197-cut-sip.test.ts > B1197 (1): Sal cut-sip carry-home sets glass.Sal down before eviction (<= 60 mm, <= 15 deg) > seed 5 tick 50472 (sip.1 prev=27, evicted after 13 steps): glass.Sal step <= 60 mm and <= 15 deg
MEASURED B1197(1) seed 5 tick 50472 (sip.1 prev=27, evicted after 13 steps): maxGlassMm=55.61mm@252, maxGlassDeg=7.42deg@212

 ✓  unit  tests/scene.sal.b1197-cut-sip.test.ts (2 tests) 695ms

 Test Files  6 passed (6)
      Tests  28 passed (28)
   Start at  20:42:02
   Duration  234.95s (transform 7.71s, setup 0ms, import 10.88s, tests 222.39s, environment 1ms)
```
