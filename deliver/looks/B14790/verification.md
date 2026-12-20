# B14790 · Two stacks leaving a single reserve grip

Dec 20, 2026, Mountain Time. One geometry trial. Only post-release positions changed on the two legal columns, on both tiers. **All four calls together still have nine positive-volume post-release pair-ticks per tier**, down from fourteen. The nine start with overlapping pieces in Vince’s hand. No change to the hand, game, clocks, ownership, earlier test pins, stock bodies or art.

## Attribution and scope

The full-registration observations on public 802f114e207b3ee382032ad9355de4de2dd112cf and clean B14780 e3d4a7570ba19a99133d120d137a8199e99e67ba are identical per tier, including positions and event/pose digests. This is not a B14771 regression. The multi-grip raise correction excludes simultaneous touches. B10991 recorded seven overlaps in an older night, not a flight trial on these two valid columns. B11010 concerns a four-piece own break, not either of these two-piece calls. No more trials on the six-stack problem.

Product branch agent/vince-flight-b14790 uses only public parents. Its merge 9db1464474e6cc98828e263918710d969de4c705 (802f114e2 + 05e1634f7) has the same tree as B14780: 25377e799c875c945910363373b8f444bb4f95b2. The one additive product commit is f3a23739c43f85cd12981b016f83b045bbbefad5, tree a1faed23b071a3d836301e790ea8525b21c909ea. Only src/scenes/table/onmove.ts and tests/pot-flight/single-grip.test.ts differ from B14780. The proof branch agent/vince-flight-proof-b14790 is separate, from 802f114e2. Its c1b3b9dc1 preserved the baseline before any product change.

## Measurements

night.first seed 93, capture, autoplay from tick zero, sound list read, seatThree plus registerSalHandSteps with the actual bodies. Four calls found by seat, kind, count and ordered physical IDs, not a new timing pin. Same contact counts on rough and film. Held includes release. Intervals are identified by their ending tick.

| Hand, IDs in move order | Touch / release | Held pair overlap | Post pair overlap before → after | Landing ticks in ID order |
|---|---|---|---|---|
| 15: stack.Donnie.6 / stack.Sal.14 | 83512 / 83544 | 83516–44, 29 | 83545–51, 7 → 7 | 83556 / 83554 |
| 17: stack.You.12 / stack.Donnie.12 | 94548 / 94576 | 94552–76, 25 | 94577–78, 2 → 2 | 94586 / 94590 |
| 19: stack.Donnie.39 / stack.Sal.1 | 104588 / 104620 | none | 104621, 104622, 104624, 3 → 0 | 104633 / 104632 |
| 20: stack.Sal.5 / stack.Sal.13 | 110712 / 110760 | none | 110761–62, 2 → 0 | 110774 / 110770 |

The earlier two grips end with identical centers. Their full records, including all later poses, remain unchanged. The later two release at 749 and 743 mm, a legal 6 mm center separation for 6 mm thick flat boxes. Their independent paths then squeezed those layers together. The new path carries a real column to two level places only when its bottom lands first. It lets the upper piece finish its own turn one layer above the bottom. Existing checks reject incomplete moves, broken rolls, cuts before release and impossible permutations. No seed, mode, object ID, hand number or tick selects the path.

For hands 19 and 20 combined, per tier:

- Positive-volume stack pair-ticks 5 → 0; uncertified in-pair intervals 9 → 0, outside stack intervals 1 → 0 (stack.Sal.13 versus stack.Donnie.59 ending 110764); outside stack endpoint contacts zero throughout.
- Post-release prop contacts 4 → 0. Prop intervals 8 → 4. Both stacks already intersect roll.Vince.0 at each release, so both intervals ending 104621 and both ending 110761 **cannot be cleared by an after-release correction**. No later prop interval remains uncertified. The other two hands still have six post-release roll contacts and ten uncertified prop intervals. All four hands still have a roll contact at release. This is not a whole-grip repair.
- Through landing, longest observed steps including the held portion: H19 59.0001 mm or less on each tier, H20 56.038 mm or less rough and 55.580 mm or less film. The first step alone never exceeds the last held step. Same release, original spin on every tick and exact derived landing times. All flight checks read every tick including settled members.
- Game happenings through H20, game and physical cash state in all four windows, visible IDs, wrist, drawn poses through release and landed poses all hash equally before/after. Only the post-release flight hash differs. All 61 reverse snapshot seeks per tier matched forward reads. On copies only, 122 early cut samples per tier (touch −1 or release −1) match baseline exactly; cuts at release or one tick later produce no difference from the same build’s normal poses. No hypothetical cut goes back into the running engine.

Stack geometry is the pre-existing pot-flight flat oriented box test with an interval certificate using linear translation, turning-corner bounds and recursive subdivision. Non-stack bounds use flat boxes or disc/tipped proxies. A failed certificate is not by itself proof of a collision. This did not inspect a physical headset, assess mesh fidelity or certify all game seeds. See the independent reserve-origin referee’s B14802 for the in-hand geometry, not included in these measurements.

## Reproduce

The approved tree was archived directly under out/ap90. Its copied hashes passed 15/15 and its config keys 14/14. Use a clean checkout without protected originals, with the stock public assets including public/audio/opus/voice present and VRPOKER_REFERENCE_COPY set to the verified copy. The first local trace setup had numbered import lines and failed before running a night. Syntax was corrected before collecting the baseline. No source workaround.

Set PROOF to a fresh external copy of the three scripts only. Set GEOMETRY to the absolute path to the unchanged tests/pot-flight/geometry.ts from the B14780 tree (blob 5be7618408143fadede7a19ec0314bff362ffb66). The collector refuses to overwrite evidence. From each measured commit run:

```sh
for tier in rough film; do
  node --import tsx "$PROOF/trace.mjs" "$tier" "$GEOMETRY"
done
```

On B14780 and f3a23739c additionally run:

```sh
for tier in rough film; do
  node --import tsx "$PROOF/seek.mjs" "$tier"
done
```

Run `node "$PROOF/compare.mjs"` after collecting all ten JSONs, or run the comparison directly on the committed files. Paths are millimeters rounded to 0.01 mm; digests use the unrounded values. The run checks changed positions separately from spin. Both tiers passed the committed comparison.

## Regression and controls

The new regression file, SHA-256 51ddfcefca8ae5da231ca27638136dfe00f98eea3e64209bae4fce5894e6cfc6, was added to the public baseline tree first. It failed 2/2 at the collision assertion in 144.87 s. On the candidate, the same file passed 2/2 in 154.64 s. Typecheck passed on both. The candidate onmove.ts SHA-256 is 3827ada170d3a10823f58b60dbb0497ef938b14f92256db3f0f19eebbe4efa5c.

The unmodified B14771 payment regression passed 4/4 on both B14780 (315.87 s) and candidate (330.52 s). The historical reserve-payment and withdrawal suites are still red, 11/17 on both (298.45 s and 272.23 s). The baseline failures are Donnie at 62317 on both tiers, Vince at 78636, Vince at 61189 on both tiers and live second press in air returning house_card rather than ranking_card. No old assertion was changed or replaced.

Both unmodified room shader tests passed on both builds (B14780 353.10 s; f3a23739c 401.11 s, including 55.465 s rough and 337.304 s film test bodies). These browser controls do not measure flight appearance.

The centre-speed checks are not a monotonicity guarantee. H19 takes a first free step of 58.00 mm on both tiers after a 59 mm push. H20 takes about 56.037 mm rough or 55.580 mm film. On both tiers, H20 stack.Sal.5 continues turning while it translates about 0.27, 0.20 and 0.12 mm on the three ticks after stack.Sal.13 lands, then drops one layer (6.00 mm) on 110774. This final increase in speed is visible in the saved paths. For each stack take the Euclidean distance between successive triplets in records[3].path; rounding the coordinates to hundredths may change a near-equality by a hundredth. The test uses unrounded coordinates.

The last, broad control command below did not complete on either build (wall timeout, exit 124 both). The last reported completed file on B14780 was table.moneydrop, 3/3. Before its 1050 s cap the candidate reported, among others, table.touchtick 5/5, table.drawto 1/1, table.moneydrop 3/3, table.startmoney 5/5 and table.paid-call 2/2. No full pass or equivalence claim for that batch; no retries.

```sh
npm run typecheck
node_modules/.bin/vitest run tests/pot-flight/single-grip.test.ts --maxWorkers=1
node_modules/.bin/vitest run --maxWorkers=1 tests/pot-flight/payment.test.ts
node_modules/.bin/vitest run --maxWorkers=1 tests/men.reserve-payment.test.ts tests/cash-takeback/withdrawal.test.ts
node_modules/.bin/vitest run --maxWorkers=1 tests/room.shaders.test.ts
node_modules/.bin/vitest run --maxWorkers=1 tests/table.awardride.test.ts tests/table.heldaward.test.ts tests/table.paid-call.test.ts tests/table.drawto.test.ts tests/hands.reader-pickup.test.ts tests/table.moneydrop.test.ts tests/game.night.test.ts tests/core.test.ts tests/table.paidnow.test.ts tests/landing-input tests/table.startmoney.test.ts tests/table.handsteps.test.ts tests/table.moveuntil.test.ts tests/table.touchlate.test.ts tests/table.touchtick.test.ts tests/table.ownbreak.test.ts tests/table.potstep.test.ts
```
