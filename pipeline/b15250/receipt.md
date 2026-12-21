# B15250 — live arm handoff, watch and glass

RED. The shipped arm bones on both tiers match the dropped flag, not the head-relative arm, for both controllers and tracked hands. The wrist itself stays correct. Do not fix the poser alone: that would separate the strap and dial and move the sleeve outside its existing glass guard.

## One attempt

Q 7594175b506ef163df656bebf353d59ac9411f7e, diagnostic f43e3abc21b49895080e5d324b7b4a486471f501 (blob 85d66e531f9fe855b31f02b5fdcff5e857a27b6c). No production edits. Full external copy verified 15/15; manifest 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83. 16 GiB before npm ci; 15 GiB before focused strict tsc (passed) and single execution. VRPOKER_REFERENCE_COPY pointed to out/work/b15250. Command: timeout 180s node_modules/.bin/tsx pipeline/b15250/wrist.probe.ts. Exit 1 at final assertion, 32 of 64 arm observations over 0.1 mm. Raw combined output in run.log, SHA256 eed982a0c40a12f8cea56fb1a4b91751cd1d11b1f2833cc9c964b7b3216da65f. No replay of stock, watch, or lamp tests.

Live night.later seed 2, synthetic open controller gripSpace or 25 joints through headsetSource and sessionInputs, with live mouse before and after. Seated, near raised wrist, translated head and hands (+85, −45, −215 mm), returned wrists relative to leaned body, loss, handover break, mouse. Sixteen snapshots; seven historical wrists each. No press on the watch. No pixels, physical Quest, or real glass strike claimed.

Production loadBuiltHands.draw and buildWords.draw on actual rough/film GLBs, with network replaced by file reads and texture decode stubbed, no renderer. Compare actual rest-relative GLB forearm, elbow and upper-arm bone transforms against armAimDrawn with the same wrist history and either marked or dropped current wrist. Measure skin with SkinnedMesh.getVertexPosition: rigid forearm samples in the 80–200 mm band (290 rough/627 film per side), plus left strap (105/185). The measured rigid skin follows the recovered bone to 0.001 mm reporting precision. Wrists match builtHandPose. Drawing left the recorded hands, pending decision, step number and inputs unchanged.

## Measured discrepancies

Distances in mm. Three numbers per arm are displacement of the forearm endpoint, elbow ring witness 35 mm off axis, and upper-arm cap center from the intended transforms; not an assertion that the entire cap is visible. Both tiers and both XR modes agree. All dropped-current comparisons round to zero.

| Snapshot | Left | Right | Seat shift if only poser fixed | Button shift |
|---|---|---|---:|---:|
| Seated / near, upright | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 |
| Lean, raised near wrist (362, 669) | 206.659 / 209.673 / 230.087 | 22.054 / 21.705 / 386.176 | 18.196 | 20.082 |
| Lean, resting wrists / lost / exit break | 195.582 / 199.815 / 253.891 | 22.054 / 21.705 / 386.176 | 17.828 | 19.674 |
| Mouse seated / back from XR | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 |

In live leaned XR the present watch seat, strap bone and button center agree. The intended raised button center still lands inside the old 22 mm hit radius, but only by 1.918 mm: translating just the strap is not acceptable. The strap's most displaced vertex would move 27.599 rough / 27.574 film. Mouse E is a distinct preexisting disagreement: the rig follows lean via BODY, yet the unmarked UI wrist lacks the lean vector. Its seat already misses the strap by 9.934 and its button center by 10.994. No controls changed.

The glass measure is the largest signed distance of sampled sleeve vertices outside the union of glassArms balls with the opposite hand carrying. It measures guard coverage, not actual interpenetration with a glass. At leaned near left: current rough/film 8.987/10.322 outside; changing the arm alone predicts 119.215/123.545 outside. Right 9.595/10.568 becomes 8.782/10.249. Even the seated baseline has exposed cloth; do not describe the guard as a mesh guarantee.

Log key: intended/dropped = three arm displacements above; wrist = root vs built wrist; skin = sampled skin vs recovered forearm; guard = current and intended skin vs unchanged balls. watch = UI vs current seat (film group origin, rough nearest emitted case vertex), current bone seat vs UI seat, current vs intended seat, maximum strap displacement. button = current bone top vs current center, current vs intended center, current touchedSpot result for the intended center. kind is the last headset source reading, not the active source for mouse rows.

## Minimal coherent repair, not implemented

- src/hands/built.ts:115–125 supplies lean and withHead on current and historical wrists. src/hands/clay-pose.ts:714–715 loses only the current marker while sanitizing p/q. Preserve it; no new global flag. sleeve.ts:134 otherwise ignores current lean with REACH and BODY off. Left is not eased; right mixes the stale current line with up to seven marked prior lines, then aims the upper arm from the stale current shoulder. B8402 tests/hands.xr-shoulder.test.ts calls the solver directly and misses this handoff.
- Use a shared world-to-arm pose helper for the watch and its UI bounds (src/ui/watch3d.ts, words3d.ts, system.ts; src/capture/focus.ts), taking the presented wrist for display. Apply the same marker and vector in src/hands/system.ts at the wrist used by touchedSpot, including the separate real dial for both measured and clear-index checks. Preserve the help labels, actual-wrist interlock, thresholds and hold timing. Gate any broader mouse/take correction separately.
- src/hands/glass-arms.ts must guard the marked current line on both sides, retaining existing conservative coverage for movement and history. Shared callers include hands/system.ts, hands/table-port.ts and scenes/table/index.ts. Do not shrink clearance or move hands. Verify against the actual sleeve and glass before clearing. Neither direct studies supplying a forearm nor general reach settings need changing.

## B15244 — separate analytical lamp record, not a B15250 run

The [B15238 receipt](https://github.com/BrandonChurch93/VR-Poker/blob/c68b5eed7c3383f358bfa51f0290883146770086/pipeline/b15238/receipt.md) records one observed changed-tree peak. P values below are analytical reconstruction, not captured geometry. No third lamp trial. From the stationary wrist (−160,1200,120) mm, identity turn, smooth(7/12) trigger 0.653380594, initial thumb/index curls 0.4855508/0.5374875 and seven-tick rounded interpolation, targets are P (−231.2424,1257.5352,56.0815) and changed Q (−217.8349,1257.5352,84.2876) mm.

At 506, second held sample, changed shown wrist (−176.5242,1216.4386,109.7964) mm, quaternion (−0.0985405,0.036742,0.200368,0.9740598), curls (0.5021118,0.5501507,0.3289403,0.3289403,0.3289403). The 11.3 mm index skin sphere a quarter of the way from MCP to PIP has center radius 6.384293 mm, height −20.574479 mm relative to the actual handle. Its center is 4.679096 mm inside the handle's lathe. The reconstructed 15.979096 mm peak is a proximal sphere, not a tip, cord, stale pose or GLB penetration measurement. P same sample 16.108139 mm. At 505 that sample worsens 11.373 → 13.571 mm; at 509/510 index tip depth changes −0.024/4.997 → 5.467/6.394 mm, then settles near 0.034 at 511. At the stationary open approach, index curl 0.25 alone gives about 3.793 mm proximal midpoint overlap. A held-only yaw correction cannot certify the approach or withdrawal. Keep the change separate.
