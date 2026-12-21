# B16898 — partial, not for integration

Base 27fbd0d7e69980c619680ffa57400b2eb479f479. Setup, unchanged baseline, and revised run exhaust the three starts. No shopping, injected gestures, XR, full-night or old tests. The two systems run on a normal clock from stock mouse events; the served tool and a fixed measured Tripo Donnie head are fixture inputs. All distances below are mm.

| Observation | Baseline | Revised |
|---|---:|---:|
| Left clipper release source / clay arm | 595.416 / 564.224 | 559.999 / 559.999 |
| Offset clipper release source / clay arm | 595.416 / 559.891 | 559.999 / 559.891 |
| Tonic seated pickup shift / penetration | 6.056 / 5.975 | 0 / 0 |
| Tonic long E (185 ticks) shift / penetration | 19.964 / 19.832 | 0 / 0 |
| Long E keyup shift / penetration | 38.776 / 23.189 | 56.189 / 30.327 |
| Long E keyup clay step | 49.751 | 49.110 |
| Arrow and aim (323 ticks E) keyup shift / penetration | 38.510 / 23.069 | 45.220 / 23.995 |
| Tonic lay shift / penetration | 4.056 / 3.975 | 0 / 0 |

Five baseline failures. Revised: both clipper placements and short E pass; long, keyboard and new beside case fail. Both arms within 560 mm, eye lean at most 440.907 mm, source steps at most 36.667 mm. Every case takes and releases once with the first release 15 ticks after up, then reaches the table with empty hands. Arrow lift/lower moved the bottle 40 mm up and back, focused E did not move the eyes and the bottle remained stationary while the free hand moved. The long E approach reaches 201.958 mm from the measured head centre (204.453 baseline); this is not a contact award test.

The first revised long failure is tick 829, six samples from E up at 824. Source step 30.894 mm, clay 49.000 mm. Grip asks for y=1.102681 m; table gives 1.151091 m. That height matches the table's post-top crossing (head y minus projected up plus 80 mm bottle half). The hand preview checks endpoint keepOut only. Table carry also invokes heldRound with previous position and history (src/scenes/table/queries.ts:411–418). The joint solver can fall back to the former uncorrected clay hand when it cannot satisfy a step. The logs do not distinguish which iteration failed. Next: preview the swept post transition without mutating carry history and steer the wrist outward before descent, preserving the turn, shoulder and step. Do not ship the regression.

run1.log and run2.log contain the measurements and failures. The strict focused type check initially omitted the Sal puppet module's ManState augmentation; including the existing module resolved those three diagnostics (type2.log). Revised results measure both source and solver together, not an isolated source-only run.
