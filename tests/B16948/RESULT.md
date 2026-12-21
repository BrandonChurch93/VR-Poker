# B16948 — Sal's right arm, measured on the game

Base: `aa942a6b5b8a4ae959069f3e715854a410f33414` (private B16946).
No existing assertion, fixture, asset, approval, table, action, key stamp or audio change.
Not a claim of a green whole-night suite. These are targeted game and geometry checks,
not a render or a subjective assessment.

## What the 14 original failures measure

The build operator's scene.sal.body-wholestep output and the checked-in assertions agree:

- Seed 2, four rows. The two 5 mm hold rows, world and drawn, each require a
  non-empty set of moving holds. Both sets were empty, not over 5 mm. There
  were 1,025 money off-steps. On 24, the elbow alone moved (0.040 mm peak).
  That was real: the live money lift affected the initial bend for a hold
  subsequently fixed by the roll's whole-step solve. The last failure was
  2.438 mm in stack.Sal.9 at 67712. Do not introduce fake motion to fill a
  positive-sample guard: the elbow row also demands a moving example.
- Seed 1987, two rows. Real penetration of his own and won stacks, including
  stack.Donnie.4 on a deal at 26492 and stack.Sal.14 and stack.You.9 on
  the way home from a roll at 27432 and 27460.
- Seed 3, eight rows. Two real stack failures, including stack.Donnie.4 and
  stack.Sal.19 during the key carry. The other six are the combined stillness
  row, both 5 mm hold rows and all three elbow rows. The off-step reader
  knows deck, talk and money, but not the key plan: 100611 and 100614 are
  tagged as money while he reaches for the ring. His right hold also moves
  on 43 off-steps outside the money sample. The first jump at 100609 was
  genuinely over 60 mm; that does not make the rest of the reach money motion.
  The non-reaching left hold's 51.708 mm step there also remains visible in
  the measurement; this is not a left-arm patch.

The key transfer uses a different contract: it starts at 100608, touches at
100617, releases at 100632, and the plan ends at 100668. Stopping the hand
between 15 Hz body steps would leave the moving ring behind. The focused
test checks the actual drawn ring on each carry tick and the original rounded
grip coordinates, plus the plan's entry and exit. It does not exempt a
single tick in the historical stillness tests. Those tests still need a
separate decision on classifying keys and on which seed supplies movement.

## Method

Run from the root, with the reference-copy environment in place. Three job
starts including setup; estimates / caps 4 / 8, 5 / 10 and 5 / 10 minutes.

1. `node_modules/.bin/vitest run tests/B16948/arm.test.ts`, rough, fresh
   night.first autoplay, stepped false, list read, Sal's hand steps registered.
   See before.log: all three seeds failed. Advance the engine without cuts or
   world edits; pose only the requested windows and each deal at +92. Count
   797 skin vertices directly via Three.js, summed weight > 0.01 on the
   original 17 bones. Read oriented physical stack boxes, without cushion:
   own standing in world and won standing as drawn. The three numbers after
   pose order are right hold / left hold / right elbow step in mm; isolated
   probes have no preceding sample and print zero motion.
2. Add the two historical key controls below. See mid.log. Grip-preserving
   swivels alone did not clear the tall pile on the empty return, 2.429 mm.
3. Same command as 2, with the empty-return arc and additional off-step,
   live-money, deck, grip and exit controls. Also strict TypeScript:

       node_modules/.bin/vitest run tests/B16948/arm.test.ts tests/scene.sal.keys-take.test.ts tests/scene.sal.keys-seek.test.ts --maxWorkers=2
       node_modules/.bin/tsc -p tests/B16948/tsconfig.json

The late arm check runs after the deal or roll can replace the earlier
clearance, or the key plan bypasses it. It uses the existing skinned
penetration query in measure-only mode. Rotation about shoulder to wrist
keeps the hand in place; a second axis through the hold can turn the hand
around its fixed grip. There is no previous-frame input. The roll's empty
return arc depends on stack height and is zero at release and at home.

## Results at 813ffe8d46514eff4c07de0af21e248074b1af68

| Seed | Own depth before → after (mm) | Won depth before → after (mm) | Roll off-step samples | Largest roll hold step (mm) |
| --- | --- | --- | ---: | ---: |
| 2 | 2.438 → 0 | 1.686 → 0 | 81 | 50.525 |
| 1987 | 2.720 → 0.106 | 2.966 → 0 | 69 | 53.124 |
| 3 | 2.518 → 0 | 2.750 → 0 | 48 | 52.145 |

Roll off-step hold and elbow motion was zero in the windows. The three
seed 1987 ante off-steps at 9389–9391 provided live money movement with
the hold below 5 mm and elbow no farther than hold. The seed 3 key entry
step fell from 96.599 to 26.975 mm. Largest right hold step 43.0745 mm,
contact at most 29.5844 mm, the original 16 grip positions preserved to
the measurements' mm precision. At exit the hold moved 0.946 mm and the
elbow 28.435 mm (formerly 107.642 mm). Both-tier key take and seek
controls passed 19/19. Scoped TypeScript exit 0.

**Open, not hidden:** final.log is 21 passed / 1 failed. The extra left
deck probe in this last run measured a 24.2792 mm maximum change against
the left hold among 1,516 consecutive card-pairs marked rides at
26400–26504. The left hold moved at most 38.2604 mm. This new probe counts
all labelled rides, including before confirmed lift and on whole steps.
The dealride control identifies lift separately. The operator's old
off-step sample is not a matched baseline for this new observation.
Its cause is unverified in these three starts. No adjustment of its
0.01 mm assertion, or claim that the full suite passed.
