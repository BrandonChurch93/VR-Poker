# Rear handle pickup — fails the final clearance check

Do not merge as a safe grip. The two failed runs used the same product code (49a9ab75cb7fd744fdae8be07090d6cd5009fb33, based directly on 955273a9832406cf65a41f410c07c4dd4d153f99). The new pickup turns the teeth out, but a later table translation puts the prop into the fingers. No B16842 fallback, other target, distance edit, XR path edit, or changes to shop, solver, animation cadence or renderer. No visual or headset test.

The mouse tags only its named clippers take. When the hands accept it they remember that choice on the initial pose of that hold, use the same least-turn outward orientation and closing blend as the aimed tools, and solve curls with the rear handle under the fingers. This does not classify the clippers as a spray. A source change does not reselect the grip mid-hold.

## Runs and controls

Three starts including setup. Both measurements used B16854_RECORD=1 with only handle.test.ts in Vitest and a focused strict TypeScript check. Each used real engine mouse events at 16:9, night.first seed 877, pressed the projected card with fingertip contact, paid 30 for the clippers and 30 for the tonic and used E, Tab, a moving pointer, wheel and T. Both hands kept their tool. The pre-T check saw no clip.on or clipper use. A second trigger on the restored Donnie gave nothing, not a second restoration.

- [pickup.log](pickup.log): TS 0, Vitest 1, 40.02 s. Both failed the original wrist-to-final-edge equality check. That is a real discrepancy. The first harness remains in 49a9ab75.
- [validation.log](validation.log): TS 0, Vitest 1, 38.94 s. Separates orientation from table translation, retaining both. Both routes fail the final skin allowance. Camera, tonic and hairspray generic fist results compared equal with and without the new handle option on both sides. The paid tonic was held for 524 ticks without the marker. This is not a full regression suite.

The test builds both production clippers meshes in memory, takes the centroid of the bounding box of all forwardmost vertices, and uses the same registration as shop/draw3d.ts. Both give local (−2.476, −1.646, 85) mm, matching the shop edge to better than a micrometre. This is mesh geometry, not a rendered frame. The full grip seated at ticks 5255 R / 5259 L, tooth center about 211 mm from the wrist. The direction cosine with wrist forward stayed above 0.985 for both.

## Final position and contacts

The hand's rigid grip pose is hands.more[side].thing, also read by shop/hears.ts. The table's queries.ts applies keepOut and heldRound to the position before the mesh is drawn. After accounting for that measured translation the edge reconstruction residual is <0.00009 mm. Without it the discrepancy is as large as 27.41 mm. Measuring finger clearance only on the grip misses this.

| Route | Settled ticks translated / total | Worst displacement | Peak finger depth against translated outline | Limit |
|---|---:|---:|---:|---:|
| Right, Sal then Donnie | 185 / 1926 | 27.41 mm at 6935 | 22.70 mm | 4 mm |
| Left, Sal | 25 / 1411 | 11.11 mm at 6027 | 5.50 mm | 4 mm |

The 39 edge samples are three rows across the metal face, after table translation. Contact tick and final visible position are distinct from a gameplay event. Head-local coordinates below are millimetres, with positive z toward the face.

| Event | Tick | Edge center in head axes | Translation | Samples inside ellipsoid / on hair |
|---|---:|---|---:|---:|
| Sal skin R | 5981 | 136.6, −26.3, 101.3 | 0 | 19 / 0 |
| Sal skin L | 5985 | −134.9, −27.8, 83.0 | 0 | 27 / 0 |
| Sal skin R again | 6511 | 123.1, 124.1, 100.0 | 0 | 11 / 0 |
| Donnie mullet R | 6918 | 28.5, 202.3, 88.4 | 21.48 mm | 0 / 0 |
| Donnie skin R | 6991 | −45.0, 149.5, 97.5 | 19.54 mm | 6 / 6 |

Sal's minimum tooth-center z during the passes was still +37.19 mm R and +12.98 mm L; neither was a grey cut. On Donnie, the center gate and direction raised G5.m02, set mask 1 and started clip.cut. Not one of the 39 edge points touched the hanging mullet box or the head ellipsoid at the cut tick. This is a **gameplay cut, not a demonstrated physical haircut**. The purchased tonic raised G5.m09 and tonic.grow at 7842, clearing the cut, then G5.m13 at 7947. No Sal regrowth is claimed.
