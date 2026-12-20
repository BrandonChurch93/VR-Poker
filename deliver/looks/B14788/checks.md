# B14788 · Empty approach to a standing purchase

The two unladen wrists stayed within 562 mm through the original paid, seated pickups. The first successful grip remained at tick 1027 on the right and 1029 on the left; both stayed held when E came up. This is an input and geometry check, not a visual grade or a headset run.

## Baselines and scope

- Clean detached B14780: e3d4a7570ba19a99133d120d137a8199e99e67ba, tree 25377e799c875c945910363373b8f444bb4f95b2. Clean public parent: 802f114e207b3ee382032ad9355de4de2dd112cf. The same mouse blob a6fd1c27c1750382e5f45012bddc4ba9d7e759d3 and original seated test b5bd0826cc6d742a6eb7c5e11d5df4d2ad6d425f were present in both. Their only differing paths were onmove.ts and two pot-flight files. The public branch contains no private merge.
- The external reference copy was verified against its 15-entry manifest, with all 14 configuration keys present. Both baselines share the same reference tree. The absolute VRPOKER_REFERENCE_COPY pointed to that copy.
- Run from the root with NO_COLOR=1 and node_modules/.bin/vitest run tests/shop.seated-18.test.ts -t extinguisher --maxWorkers=1. The two selected tests passed on both baselines despite the excursion: they assert grip, not reach. The measured seated rows in base-private.log and base-public.log match. No other seated-18 rows were run.
- B14783, 704554ba8:deliver/looks/B14783/seated.txt lines 122–132 and 289–296, identified the empty approach. The standing target in mouse.ts dates to c834d3a5b4. Its half-height plus 80 mm adds 270 mm even to a high handle. The two apexes were 1432 and 1422 mm above the ground; see plans.log, a read of mouse.save() at the two presses on the red commit.
- This precedes grip, while E stays down. It is not the loaded sit-back in hands.mouse-flame.test.ts, the post-release rise in 68417a837, the long release in 5e75d32b2, a blocked grip or a different fixture. No earlier corrective trial for this specific unladen failure was found in the inspected history. No changes to #141, #66, existing tests, config, input, grip, collision rules or timing.

## Clean commits and attempts

The only product branch is agent/empty-approach-b14788. The strict test did not change after the initial red commit. It follows the original night.later seed 1987 order and guide, including the Tab switch on the left, and samples each tick from the actual press through the first hold.

| Commit | Empty right peak at 1008 | Empty left peak at 1010 | Ticks above 562 mm, R/L |
| --- | ---: | ---: | ---: |
| 1ccccdcc3c63e2a3eb58bffaf112c769b0fc161a, test only | 594.234 mm | 612.457 mm | 9 / 17 |
| d6ec46ff6ce65e4f60826a3144b50b5c2793a099, attempt 1 | 559.999 mm | 612.457 mm | 0 / 17 |
| 180303f023ba049c1bcb9482c1a018793a11a617, attempt 2 | 559.999 mm | 559.999 mm | 0 / 0 |

Attempt 1 lowered only the unreachable overhead point along the vertical line to the grasp. The original flatOn safety check rejected the left route. The geometric diagnostic in clearance.log shows why: sample 12 of 24 would have crossed the top of the target by 11.58 mm. Attempt 2 kept the original midpoint height on that arced approach. It checks reach and speed at every prospective step and verifies clearance of the target and neighboring standing things before accepting the shortened path. No third trial was used.

The original guide rows match the baselines except REACH. Both complete rows now report zero ticks above 562 mm, including the later loaded return, with Vince's blast still at tick 1262. In the new test, the right and left empty paths respectively lasted 60 and 50 ticks, with maxima of 35.031 and 35.464 mm per step and zero target drift. Minimum wrist spacing was 374.599 mm; minimum hand-to-hand clearance was 261.092 mm, head clearance 169.375 mm, and felt clearance 45.623 mm.

## Reproduction and logs

- guide-base.log: run tests/empty-approach/guide.test.ts alone; both cases failed only on the reach assertion.
- attempt1.log and attempt2.log: run tests/empty-approach/guide.test.ts tests/shop.seated-18.test.ts -t extinguisher --maxWorkers=1. Attempt 1 passed 3 of 4; attempt 2 passed 4 of 4, with 43 other seated cases filtered out.
- npm run typecheck: type-base.log retains the initial sparse missing-import errors. After adding tracked parts/PARTS.json, pipeline/faces/lips_gap.ts and the card_fit.ts and hold_fit.ts helpers to the checkout, type-base2.log, type-attempt1.log and type-attempt2.log each exited 0.
- controls-grip-aim.log: on clean 180303f02, run tests/hands.extinguisher-contact.test.ts tests/hands.aim-served.test.ts tests/hands.served-lay-rise.test.ts -t extinguisher --maxWorkers=1. All 8 selected tests passed, including both rough and film surface-contact checks on both sides. 25 unrelated cases were filtered out.
- controls-lean.log: on that same commit, run tests/hands.extinguisher-focus.test.ts tests/hands.extinguisher-nozzle.test.ts tests/hands.mouse-lean.test.ts tests/lean-camera/pickup.test.ts --maxWorkers=1. All 21 passed. The final three groups total 33 selected passes, not a full gate.
