# B14799 | Live desktop drink release

No B14792-style withdrawal shove in any of the six free releases measured. One real two-hand collision during whiskey carry, one obstructed glass landing before rest, and a small glass placement offset are distinct from withdrawal. Do not treat this as an all-green suite.

Public test base 180303f023ba049c1bcb9482c1a018793a11a617 on agent/drink-mouse-release-b14799. Local measurement base B14794 94cf328739c0421fe0f631a038c46d816e3c13c6 (bundle SHA256 06909440661a92df164cb32d6537b78257d6fa5c643fa20002c10971ee11cdce); only tests/drink-mouse-release/night.test.ts added. No source edits. External reference copy checked before runs, matching approved tree ID 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. Each clean run had 17 GiB available.

## Measured routes

Dec 20 2026, MST. Mouse events only including keyboard bindings, live night.later, 1987, room.v1 16:9. No autoplay, order, scripted holds or externally supplied wager. All rows below paid one $10 ante by picking stack.You.14 and dragging across the line via (0.115,0.19) to (-0.04,0.09). Times are world ticks. Actual free = freePlaceNear agrees to within 1 µm at release and rest, not just at pointer aim. Nearest gap is the other table footprint at release, not the hand separation. Every tick from release through the end: max horizontal distance from release and max 3D distance from first sleeping pose; snapshots also contain orientation, both actual grip points, blend, possession, velocity and byX/Z. No post-rest push markers or displacement, including on the obstructed route.

| Mouse target / actual hand | Grab | Up input | Release | First rest | Ante | End | Nearest mm | Max from release / rest mm |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Glass L, E held through withdrawal | 911 | 1138 | 1154 | 1154 | 2121 | 2386 | 98.236 | 0 / 0 |
| Glass R | 447 | 674 | 690 | 690 | 1177 | 1442 | 75.006 | 0 / 0 |
| Whiskey L | 559 | 864 | 880 | 885 | 1367 | 1632 | 9.217 | 0 / 0 |
| Whiskey R | 547 | 852 | 868 | 873 | 1355 | 1620 | 9.217 | 0 / 0 |
| Case beer L, retaken | 1225 | 1440 | 1456 | 1461 | 1942 | 2208 | 6.782 | 0 / 0 |
| Case beer R, retaken | 1325 | 1630 | 1646 | 1651 | 2132 | 2398 | 6.782 | 0 / 0 |
| Glass L, E released before put, blocked | 911 | 1228 | 1244 | 1250 | 2121 | 2386 | 0 | 192.822 / 0 |

Whiskey and beer return to (0.328,0.199) and (-0.215594,0.4044223) respectively. Glass aim (0.238,0.328): left leaned lands within 0.0001 mm, right lands at (0.23665,0.3304), already 2.754 mm off at release. This exceeds a 2 mm absolute aim standard, not a post-release shift. The test checks movement from release, not promise of exact mouse aim.

The right bottle is latched with Tab during both left glass runs, then laid separately before the ante. Without staying leaned, the glass is over (0.166664,0.440392) on button-up despite the free home aim. First unheld tick 1244 is in air over the house card (-0.030266,0.351290), freePlaceNear says elsewhere. T1245 exceeds 2 mm and T1250 rests at (0.16,0.32), 78.409 mm off home. This is a constrained placement plus pre-rest relocation, not a free release shove. Compare the otherwise identical leaned control, keeping E down until after withdrawal.

## Mouse motion owner: left whiskey contact

Reproduced twice. On the pending ante after 120 ticks (t370), Tab down 2 ticks, up 10. At t382 move from (0,-0.2) to bottle centre screen (0.3530848997,-0.3675988524) linearly over 28 ticks; wait 18. E down t428, wait 60. At t488 re-aim the same bottle (0.1789858798,-0.5866776869) over 10 ticks, wait 18. Button down t516, take t559. E up t636 without moving mouse or releasing button. During sit-back first hands clearance violation t667; worst t668 left tip0 vs right tip1, radii 9.5 mm each, centres 8.074 mm apart (−10.926 mm). Left holds whiskey, right empty, wrists 200.952 mm apart. The unmodified bench.clearances result matches the independent minimum using handPoints. See drink2d.log worst for centres. Investigate src/hands/sources/mouse.ts wrist separation and arm projection around 7171–7188 before blaming table release; wrist-only separation is insufficient to establish fingertip clearance. Not a mesh test.

## Evidence order

- 14:42:30, drink1.log / dtypes1.log, 75fe1368 locally c88a9c0b. 1/6 green. Initial left glass aim after staging still picked by right despite Tab; not counted as left. Right whiskey without lean missed; both beer case aims offscreen. Left whiskey collision present. The original moves check expected only the ante and did not account for real bottle pickup cues.
- 14:43:22, drink2d.log / types2d.log, d4b8c736 locally d1fd8be1. 4/6 green. Camera drag, E for distant targets and real bottle latch. Exact moves now include the game's own bottle.pickup or beer.take before the single ante. Left whiskey and obstructed left glass remain strict failures. Full six at this revision.
- 14:44:20, drink3d.log / types3d.log, 07021a87a14ef32f3565ca00cc31a07fd03bf49c locally dc6bf5fa. Only new leaned left glass control selected, 1/1 green, six earlier rows not repeated. Added home availability assertion; prior six home answers logged. No single seven-row run claimed. Typecheck passed at each revision. Commands, local revision and tree in logs. No further trials.
