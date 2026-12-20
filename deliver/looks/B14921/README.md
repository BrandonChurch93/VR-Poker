# B14921 · Beer directed at Sal

**The liquid reaches Sal under the existing short-jet model. The wrist and bottle centre do not.** No change to reach, camera, tilt, timing or SHOP is indicated by this case. The old conditional in tests/hands.mouse-pour.test.ts asks for centre distance ≤0.40 m if a response occurs. That implication is false here. The old test remains unchanged and unresolved; it was not run again.

## Scope and method

Exact B14900 base 07fddeca7cceacc0bdf84c825ecbef0f880dc967; clean test-only commit 2a2132b1dd8c39c1c344566f72321023695068c7; unchanged src 54726d5ed72f5a631d9683f92b01d23b4016afb7. Whole reference copy checked externally, disk checks in logs. The first run passed 3/3 in 19.98 s; typecheck exited 0. No product edits or browser/headset claim.

Stock setup supplies one shop.buy:beer press at input 30. Pickup, pointing, E and T are simulated mouse inputs to the night.later engine, seed 1987. The test copies the original approach, poses and durations. No direct world writes or supplied collision. The away control points at open felt [-0.37, 0.79, 0.08] with E. The seated control points at Sal without E during the pour. All three have liquid flow; neither negative is an empty-bottle pass.

The trajectory rows in arc1.log include 190 held samples per trial from T down, with all 70 flow ticks separately recorded. For each trial both wrists are measured from the leaned shoulders and from the preceding sample. The independent check reads the next poses on the pre-step men's slice, just as TABLE must before the men step. It verifies the lower lip from the 230 mm bottle, 9 mm opening radius and rotated axis. It then scans a continuous gravity parabola at 1,024 intervals and bisects the first entry for each of the three oriented ellipsoids. It uses the specified discharge speed and 220 mm / 150 ms limits but not TABLE's 12-chord collision function or any hearing radius. This checks the game's geometric model, not the fluid dynamics of a real beer.

## First contact

T ran from 1392 through 1451. At 1425 the mouth was already 0.396054 m from Sal's head centre, but the jet missed. At 1426 the bottle centre was 0.483331 m away, the lower lip 0.394744 m away. The actual wrist was 0.559964 m from the shoulder with a 2.143 mm step and 0.448288 m lean. The pointer stayed on the projected head each of the 60 T ticks, with no measured head rotation change from T down. The measured bottle axis, not an assumed pointer-to-target direction, supplies velocity.

| Quantity | Room-space measurement at 1426 |
|---|---|
| Bottle centre | [0.0842344, 1.1492374, −0.1665886] m |
| Mouth | [0.0750027, 1.2207970, −0.2565886] m |
| Axis | [−0.074848, 0.679663, −0.729695], horizontal target cosine 0.998892 |
| Sal centre and local half-axes | [0.0533852, 1.1760266, −0.6481896] m; [0.1643, 0.2429, 0.1821] m |
| First TABLE contact | [0.0526391, 1.1237612, −0.4746111] m; normalized surface radius 0.999941 |
| Jet | 219.166 mm horizontal, 97.036 mm drop, model flight 140.652 ms |
| Independent entry | 219.149 mm horizontal, 140.641 ms, 0.024 mm endpoint difference |

The model's flight duration describes the spatial arc, not an event delay. TABLE names the hit on the emitting tick. One hands.drink.sal event at 1426, given to the game at 1427. Exact first-entry recipients agree with TABLE throughout; largest difference among the 17 hit points was 0.093 mm. The largest horizontal span was 219.305 mm. No long-range ray is needed.

## Subsequent ticks and controls

| Input | Sal / flowing ticks | Felt ticks | Centre min while T / after T (m) | Max arm (m) | Max step (mm) | Drink events |
|---|---:|---:|---:|---:|---:|---:|
| E, point at Sal, T | 17/70 | 53 | 0.478882 / 0.533001 | 0.559999 | 36.667 | 1 |
| E, point away, T | 0/70 | 70 | 0.847477 / 0.832691 | 0.559999 | 50.051 | 0 |
| Seated, point at Sal, T | 0/70 | 70 | 1.042411 / 1.031060 | 0.559999 | 7.737 | 0 |

The aimed centre minimum 0.47888196315631765 m occurred at 1415, before any contact. From the next tick after the first contact through 1581 its closest approach was 0.483620 m at 1427. The mouth got closest at 1435 (0.388360 m). T up with E still down gave 0.533001 m centre minimum at 1465. E up gave 0.561414 m at 1492. The same bottle remained in the same hand. All trials stayed within 0.56 m arm and 55 mm step bounds.

The 17 deliveries at 1426–1442 total 14.167 mL. B14894's earlier TABLE-only observation (a155fc3d0a, old SHOP) reported 23/70, not this integrated result. The first contact agrees. Sal's pose changes after the event here; no controlled isolation of the difference in counts was attempted.

If acceptance criteria are revisited, use the first physical mouth-trajectory intersection, retain arm and step bounds, and keep both misses. Substituting a mouth-distance cutoff would still admit the 1425 miss. No old assertion was edited or waived.
