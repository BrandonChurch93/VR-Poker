# B15403 · What met the whiskey bottle before the close?

December 20, 2026 MT. On the nominal input, the right fingers really cross the bottle on the way up. The left passes clear on the way up despite a broad push candidate. Neither descent has horizontal travel. **Do not suppress the right nudge.** The two later thumb and closing problems are not solved by a narrower table contact.

## What was measured

MEASURED once, independent arithmetic on 15e1ce948a7012b078516f22822762f36deb03a3, clean tree, 18 GiB free, job 19090, 20:46:15–17 MT, exit 0. Node 20.20.2, no installed packages. No engine import, simulation, game test, drawing, deployment or product change. Local ignored helper out/work/B15403/geometry.mjs SHA-256 220807f49da07d2389d3bfd0d8a8a81865b323b1943fb123b015adc4ffd3404c; result.log SHA-256 1b69e7796961d185279771140465d5b64bb823ccb70653054dd09c62e923b146. Only this receipt is tracked.

The reference input is tests/B15218/flat.probe.ts blob e99ce23cb094f2a57a29da22e313518515ad5e53 on dd98e221fd1767cc44486dc656c0b96174cbe883. All sample numbers start at 1 within each phase, not world ticks. All geometry below in mm.

- Use sign −1 right, +1 left. Rest wrist [−140 sign,825,520], turn Y(−sign atan2(80,900)) followed in matrix product order by X(0.1). Open wrist [328−64 sign,807,281], turn Z(sign π/2); over is 240 higher. Interpolate rest to over in 62 samples, over to open in 36, open to fist in 12. Use quintic smoothstep for position, rotation slerp and curls. These are poses.ts rest/open/fist and the B15218 flat grip [73 sign,−64,−82]. No writes to an object, no object motion solved. The step at the end of the 15 identical open poses is represented once.
- Bottle static at [328,880,199], yaw zero. Read node table.thing.whiskey-bottle of public/models/table/table_props.{rough,film}.glb directly at its POSITION and index buffers, 768 and 1152 triangles. Nearest point distances signed by solid angle winding (maximum distance from an integer under 4e−14). Subtract the sphere radius. Negative means overlap of a sampled sphere with the solid, not the depth of a deformed clay vertex.
- Use wrist, central palm and four knuckle spheres of src/hands/skeleton.ts and system.ts:303, and quarter-bone skin samples including tips from src/hands/grips.ts:308. Raw curls, no wrist corrections; for the thumb use the bottle-only preshape of system.ts:862–873: if its axis is within 60°, around = 1 minus quintic smoothstep of (distance to authored wrap − 40)/100 clamped to [0,1]. Other possible preshapes and actual shown hand are not known. The separate glass.You check is the static solid radius 39, height 85 at [238,782.5,328], not its mesh.
- For each pair of nominal grip points (wrist plus rotated [0,−20,−80]), compare the gates in src/scenes/table/queries.ts:1306–1331: horizontal travel at least 0.001, height within 165 of bottle centre, horizontal distance at most 91, positive motion dot toward the bottle. Assume free and unowned. This is not a replay of velocity, contact response, other actors or the moving bottle. Later samples against the home position are counterfactual after a first actual impulse.

## Diagonal rise

MEASURED nearest signed clearances during the broad candidate samples:

| Hand | Samples | Fingers rough / film | Palm or knuckles rough / film | Wrist film |
|---|---|---:|---:|---:|
| Right | 37–47 | −21.342 / −21.386 | +21.250 / +21.204 | +70.815 |
| Left | 47–55 | +41.384 / +41.372 | +43.701 / +43.637 | +71.301 |

Right sample 37: grip [292.370,969.332,278.002], horizontal distance 86.665, speed 0.577 m/s. Little fingertip already −3.925 rough, −3.876 film. Against a fixed bottle the little finger overlaps at 37–43, ring 39–45 and middle 40–45. The ring witness at 42 is [331.810,987.325,200.103], radius 10.9. The right input is within human reach by B15218 but not an unobstructed reach from above. It is unsafe to require zero right displacement on this input, or to use only a palm sphere to qualify contact.

Left sample 47: grip [245.337,1024.028,223.721], horizontal distance 86.281, speed 0.482 m/s. The grip centre stays **above** the 1020 lip for the whole candidate range, but the 25 mm vertical reach of the broad disc still qualifies. Even at the closest approach over all 62 samples, film finger clearance is +36.974. A false left shove is plausible. Do not discard all high pushes: angled fingers can reach below a high palm.

## Vertical descent and pre-close at the original layout

MEASURED zero broad push candidates on descent or close for either hand; grip horizontal distance stays 44.045. These are separate geometric risks if the bottle remains at home:

- Open descent: bottle-preshaping thumb tip crosses at 19–23. At 21 the around fraction is 0.626, right tip centre [315.016,921.720,221.891], radius 9.5. Signed minima right −30.826 rough / −31.096 film and left −30.920 / −31.133. The other four fingers clear by at least 4.125 film. Central palm sphere reaches −0.715 / −0.925. At full open arrival the nearest finger sample now clears by +2.519 film. The left wrist sphere overlaps the separate glass proxy from 26, reaching −11.288; the right wrist stays clear.
- Closing from open: the last three raw curls have not yet reached 0.7 on sample 7 of 12. Fixed-centre film minimum finger clearances at samples 1 through 7 are +2.383, +1.567, −2.634, −9.863, −21.897, −34.799, −46.141 on each side. The last is a middle finger sample. These are unrestrained input curls, not measured live pre-grasp clay. A player can try to close through the virtual surface. The input is synthetic joints and prescribed pinch zero, not a measured headset trace.
- For a static authored seated wrap, the nearest finger sphere against the square bottle is −5.027 rough / −5.130 film. Do not substitute this for actual clay contact: see B15223 fcf0b4e941af0adfc5d2bd2791ae52515ebef46b tests/B15223/receipt.md for the static clay and the rejected sensitivity change.

## Live evidence is separate

STATED from tests/B15218/receipt.md: job 27900 (1/3, 100/200 s) exit 1. Right missed, peak pre-grasp travel 98.343 mm, no held mesh depth; left acquired after 31.317 mm travel and returned to home but seated clay penetrated 4.15454 rough / 4.67725 film, above 4. PATH.pre is reported in metres but not asserted. OUTSIDE is a separate report, not part of pathOK. No repeat here. B15223 job 57131 was offline only. B15318 controller proof closed, no start here.

UNKNOWN: live versus nominal contact at every tick, true force, headset motion, full hand geometry during approach, and any correction's effect on pours or grabs. The supported table question is whether to reject a high, non-contact pass while preserving real fingertip, palm and body nudges. It is not how to force this right path to acquire, or how to repair finger seating by moving the bottle.
