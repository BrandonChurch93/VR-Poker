# Sal sees a long throw before it hits

Base e1bb61812b80ca2fcd3459ef91639d00ddec0ac3. Product af3c01546ea1d4299d4e5563b619909901bb09ba, cashreach.ts only. This is a preparation, **not a catch at contact**. The hand gets closer without pretending it already holds the money. The stack still rebounds and transfers under the table's original rules.

## Eligibility

The B16422 mouse input in B16430/B16442 releases stack.You.14 at 617. The first live airborne picture is 618. There are 28 inbound pictures through 645 before the hit from engine step 645 appears in world 646. The hand is free, idle and reached by the existing drawing order. The same object's lastHitOn and lastHitTick survive the two rebound draws. The spend at 646 and single catch.palm at 647 are unchanged; the first kept picture is 648. Launch remains 735.

The stock ALONE and RUNNING throws release at 719 and 189; their first airborne pictures at 720 and 190 already show rebound. They have **zero** incoming air pictures. RUNNING also belongs to call the ante. Neither changes. EAST and WEST are real scripted tosses offset by ±0.36 m at Sal's depth; SHORT aims down the middle at z = −0.49 m. None hits Sal and none triggers preparation. Mouse targeting snaps to a selected man, so these miss controls use actual scripted inputs, not altered mouse trajectories.

The pose uses a fresh same-id hand release, an idle unclaimed arm, current velocity and a narrow projected approach to the seat. After a hit the stack's own fresh stamps bridge the rebound; the confirmed same-id transfer from idle fades the preparation over four puppet steps. No saved history, cue, generated event, synthetic object, ownership change or advance read of a future world. This is a conservative projection, not a proof that no later obstruction can ever deflect an inbound object. The comparison covers the recorded controls, not every possible throw.

## Measured closest right-hand skin vertex to the drawn stack box, mm

Each draw uses the unique table instance matrix and the band's oriented kind dimensions, not the future palm point. The skin sample uses the joined body's deformed vertices with majority hand-chain weight. This vertex-to-box distance is not an exact mesh-to-mesh intersection test.

| World | Rough before → after | Film before → after |
|---|---:|---:|
| 644 | 81.249 → 44.133 | 81.249 → 43.602 |
| 645 | 89.922 → 47.307 | 89.922 → 47.307 |
| 646 | 108.279 → 68.241 | 106.126 → 65.742 |
| 647 | 120.300 → 85.067 | 119.614 → 85.852 |
| 648 | 85.506 → 48.181 | 85.506 → 48.181 |

The regression uses fixed bounds based on rough distances minus 15 mm for both tiers. Actual paired improvements exceeded 33 mm on every one of these five frames on both tiers. There is still a visible gap. Across 1,096 paired draws only MOUSE right-hand positions changed, continuously from 630 through 662. No changed picture was farther from the stack. Left-hand signatures, event rows, stack data and action timing matched. Reverse seek error was zero.

Adjacent-tick maxima on both tiers, mm, in pad / wrist / joint / tip order:

- 618–647: 0.781 / 0.781 / 0.781 / 0.781 → 5.723 / 3.416 / 5.723 / 6.004.
- 644–648: 9.427 / 3.405 / 9.487 / 10.051 → 9.427 / 3.688 / 9.678 / 10.319.
- 648–671: 37.648 / 19.065 / 44.944 / 47.221 → 33.788 / 18.337 / 41.492 / 43.618.
- 672–766 unchanged. B16442 also follows the exit through idle. Mouse outgoing pad 36.949 mm, 56 full-share pictures with pad error below 0.00016 mm.

The mouse approach retained at least 0.965 mm sampled glass clearance and over 78 mm money clearance. Both-tier wrist, separation, hand-step and prop guards passed.

## Receipts

Start 1: flight.log, initial five-history eligibility probe, 10/10. Start 2: red.log, mouse red on all five bounds per tier, 10 control tests green. trial.log: 12/12 flight, 6/6 B16442, 6/6 B16433, 12/12 men.salcash. paired.log compares the raw red and trial records. Free bytes before probe/red/trial/comparison: 9714237440 / 9712947200 / 9711009792 / 9681858560. No third start, browser, render or install.

    node_modules/.bin/vitest run tests/B16445/flight.test.ts tests/B16442/exit.test.ts tests/B16433/guard.test.ts tests/men.salcash.test.ts --no-file-parallelism
    (cd tests/B16445 && node paired.mjs)
