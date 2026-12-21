# B15432 · Can thumb articulation alone clear the seated whiskey bottle?

**No, for all four rigs at zero spin.** Even unrestricted thumb rotation cannot move the skin vertices in the first numeric column below. These are individual vertices with no nonzero weight on any thumb bone or descendant. Their distance inside the shipped bottle already exceeds 4 mm. With wrist, bottle, weights and other digits fixed, one such vertex suffices to rule out a thumb-only change. Stop here; no refit was tried.

## MEASURED · seated stock geometry

Depth is positive inside, in mm. IDs are zero-based clay mesh indices; counts are vertex entries, not independent surface patches. Seat is the nearest pad vertex to the authored seat (8 mm limit), not wall gap. The root column is the deepest thumb-root vertex with some weight on the proximal phalanx or farther down the thumb.

| Flat | No-thumb depth | Witness | No-thumb entries >4 | Root depth | Root entries >4 | Seat |
|---|---:|---|---:|---:|---:|---:|
| Left rough | 4.068645 | ring 7170 | 1 | 4.154545 | 1 | 3.083357 |
| Right rough | 4.177326 | index 1204 | 1 | 4.118795 | 2 | 2.802162 |
| Left film | 4.677254 | index 57093 | 167 | 4.206721 | 23 | 2.624704 |
| Right film | 4.660213 | index 24834 | 186 | 4.193685 | 12 | 2.683555 |

The zero-spin deficits on the other digits alone are therefore at least 0.068645, 0.177326, 0.677254 and 0.660213 mm respectively (rounded). The root is not rigidly attached to the metacarpal alone. No penetrating point in any sampled orientation had thumb influence confined to that bone. The chord bound in the recipe is consequently vacuous here: zero is not proof the CMC can stay still.

Use positive relative angle for left positive and right negative local spin. Each column below gives the maximum penetration over all bins. These are independent static orientations, not new acquisitions. Only right +10.347992° local approximates the B15196 live spin; the other cases stress sign and section, not measured frequencies.

| Relative angle | Left rough | Right rough | Left film | Right film |
|---|---:|---:|---:|---:|
| −10.347992° | 2.906892 | 2.892590 | 3.285818 | 3.297257 |
| +10.347992° | 5.698552 | 5.696063 | 5.992735 | 5.981828 |
| +22.5° | 7.269329 | 7.266922 | 7.420299 | 7.414656 |
| −22.5° | 3.635561 | 3.825312 | 4.034297 | 3.969089 |

At +22.5° the root limits both film rigs but at −22.5° it is the pad. At +10.347992° the middle finger alone (zero thumb weights) reaches 5.220975/5.216052 mm on film. The passing default direction must not be silently reoriented.

## Base versus tip

One stock pose per GLB. Both wrists at identity, seated centre [±73, −64, −82] mm (+ left), bottle axis across the hand, around 1, curls [0.1235,0.2185,0.2375,0.2185,0.19475] from B15223. No fitted grip lookup. The actual tier's table.thing.whiskey-bottle triangles supply the rounded-square wall, not the round proxy. Winding residual below 1e−5; nearest triangle distance for inside vertices. Skinning recomposed from individual bind/pose matrices agrees with getVertexPosition to 0.000000 mm at output precision; stock bone tip versus skeleton 0.000013 mm. The 46 mm nominal radius is used only to reconstruct the authored seat.

Holding Y angles stock, differentiate each weighted link about the three parallel wrist −X axes. The cross product of the two tip-velocity rows gives the fixed-tip tangent **CMC-X : MCP-X : IP-X = 1 : −0.640491 : −1.866901** for both hands. The local outward rates on the deepest flat root samples are 0.434934, 0.439722, 0.420894 and 0.420842 mm per degree CMC-X in table order. The corresponding nearest seat witnesses move at 0.238193, 0.261013, 0.248612 and 0.247214 mm per degree despite zero instantaneous tip motion.

For only the presently violating thumb vertices, the linearized inequalities require at least +0.355331°, +0.275965°, +0.691804° and +0.512361° respectively at flat. At +10.347992° relative the rough inequalities have opposite signs: left ≥4.045679° and ≤−109.555282°, right ≥4.039764° and ≤−17.089389°. These extreme quotients indicate a near-zero or adverse slope, not useful joint angles. At +22.5° the two film linear demands reach 15.682253° and 15.647733°.

Separately, a fixed tip and stock Y angles require the projected MCP to be within the sum of the last two projected link lengths of the tip. In the branch around the stock pose, this geometric necessity gives ΔCMC-X in [−2.322765°, +12.498865°] even allowing free downstream X turns. A tangent extrapolation beyond that range is not a finite impossibility proof. The tangent ignores currently clear vertices, changes of nearest face, joint stops and nonlinear terms. It establishes neither a safe pose nor impossibility of a combined finger-and-thumb change. The no-thumb witnesses above need none of those approximations.

No approach, blend, lifting, returning, neighboring props, nails, self-intersection, face/edge clearance, skeletal gate, hardware or headset claim. B15218 remains right miss after 98.343 mm, no live right flat depth, left shove 31.317 mm and live film 4.67725 mm. No change to geometry, grip, gameplay, checks or prior evidence.

## Start ledger

December 20, 2026 MT. AD 819c604dc8f6cde9c6f0efa645888a668dcb7a0e plus only the frozen recipe at 58047d43dfa56e4fd3c2bc792ab5e0b62ad9d27a, blob e6b0cf2a0dde38f05fe10486c9355f36fa998eeb. Clean tree. B15432 job 38257, **one authorized start, one used**, 20:57:24–34 MT, estimate/timeout 90/180 s, exit 0 for measurement only. No scratch runs, prelaunch failures, install, typecheck, tests, builds or renders for B15432. External whole VRPOKER_REFERENCE_COPY verified 15/15, 17,532,243,968 bytes free immediately before launch. Command recorded, not a request to rerun:

    timeout 180s node_modules/.bin/tsx tests/B15432/constraints.ts

result.ndjson is stdout, SHA-256 2a5a2ccd7d796bb0ca69f4109c7afc2cd3b62c4f3c9aee3a30c3f578b15ef5dd. Each inside bin contains [maximum depth mm, vertex index, dominant group, outward mm per degree, count deeper than 4 mm]. Index −1 means no inside sample, not a zero gap. Spin in that file is actual local sign. redThumbLinearOnlyDeg is the interval for the linearized, already violating thumb-influenced samples only.

Prior records consulted, not restarted:

- B15180 static 64021 red (a7ab01331); later B15183 41425 lighter film only. B15196 50917 right retained-turn lift (f9d70c073).
- B15218 27900 red (dd98e221f; install 93297, TS 16705 separate). Total beyond documented launch unknown; B15244 path error not identified by fixture in 682999e kit/PROGRESS.md. B15251 b094a128a says no replay. Closed.
- B15223 57131 (fcf0b4e94; install 76509, TS 66052 then 13009) rejected simultaneous opening. B15403 19090 (e411964ac) scratch raw approach geometry only. Neither computes skin-weight invariants or tip-preserving differentials.
- B15318 controller eligibility and B15411 overhead response are distinct and exhausted, final checks B15324 job 64205 and B15423 job 14217. B15425 was source-only. No entitlement to another launch inferred from this ledger.
