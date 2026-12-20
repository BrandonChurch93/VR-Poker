# B14859 — opener retake through the first check

Both fresh browser visits completed on clean join c07cb2e9fd10097cd07ad30d1755777b05129a38. Both strict LIFE controls failed. These visits show continuity of play, not exact placement, clearance, headset performance or visual acceptance.

## Browser observations

Each visit began at the normal lobby with seed 1987. Trusted mouse and keyboard inputs drove the game; the harness used the diagnostic clock, state reader and mouse projection only. A left-hand case take at 3940 reduced stock from 12 to 11. A single pop at 4712 produced cap.3 from beer_bottle.0. The final 15 contact ticks were within 53.426 mm of the top of the upright bottle. The opener first settled at x/z 0.1507989/0.2794981 m, not the requested −0.025/0.405 m. The second press aimed at that actual rest.

| Retake | Held from | Mouse up | Free | Asleep | Second rest x/z (m) | Ante | Five cards seen | Check accepted |
|---|---:|---:|---:|---:|---|---:|---:|---:|
| Left | 5122 | 5421 | 5449 | 5458 | 0.1507989/0.2794981 | 6310 | 7747 | 7769 |
| Right | 5134 | 5433 | 5461 | 5470 | 0.1399381/0.3212122 | 6334 | 7771 | 7793 |

No horizontal motion from release to rest on either retake. At the returned marks every recorded field except label, tick and opener matched the first rest: both hands empty, seated, full open beer and cap undisturbed, ante pending, $200 in hand and $30 in the pot. The right hand then paid one $10 ante with stack.You.14. Space produced a knock and one accepted check at $190/$40. No extra pop, open menu, order, purchase, serve, spend, refused move, browser warning or page exception was observed. The left sleeve appears partly transparent by the case.

The 960×540 JPEGs are unmodified browser captures. The first two match across visits because the route diverges only after laying down the opener. Tick numbers are post-step, one above internal timestamps. Each receipt includes the build stamp, observations, events and inputs. Pose columns are tick, bottle ID, location, holder, sealed, position, orientation, opener holder and position, left and right grip blends, opener asleep and orientation. The verifier's retake and checked labels denote screenshot ticks, not the first grasp or the accepted move.

## Controls

The exact merge passed typecheck, shaders 2/2 (rough and film), new tests 9/9, adjacent tests 66/66 and build:play. The original right-hand mouse regression released at 2239 after pointer up 2211, with no unintended shop opening before the deliberate ante. The clean test-only overlay also passed shaders and typecheck. The initial-sparse directory retains setup failures from missing tracked fixtures before the sparse selection included the imported pipeline, audio and kit files.

Unchanged LIFE from 1899f0318f5162302c89d4a077d82b320b75eb8c, tests/grip-life/night.test.ts blob 106e717100f67a1e00ea6708802fba5981e61cf7: original reports blocked bottle and opener targets plus misses of 70 and 186 mm respectively. Free reports left reach in case, opener and lay phases, missing pop and order failure. Proxy contacts remain in both traces. See strict-life.log for unfiltered records. No thresholds or product files were edited.

## Reproduction

The proof branch descends from 802f114e207b3ee382032ad9355de4de2dd112cf only. The local merge parents in order are 4ea8fb03a759efb347d27a660e211483316901d6 and b40c79d6a5ae70c5801ce084ef57c6ad5bd780c9; common base 3945ac780970a5a8082a4b05b853f97428f1dbdf appears once. With both parents fetched, git merge-tree --write-tree on those parents yields 7fea4207975a164fec257e8ccf578a1e6102d4aa. Feed join.commit to git hash-object -t commit -w --stdin to reproduce c07cb2e9fd10097cd07ad30d1755777b05129a38. Adding only the LIFE blob at its path in a temporary index yields tree 9dee2366f9b693f3789b5d5fce4c32ddc314e107; strict.commit reproduces a7807808a38a3b022144712ff157de1e447cd6bc the same way. Neither scratch commit is an ancestor of this proof.

Use a clean sparse game worktree with the approved folder excluded, an independently verified VRPOKER_REFERENCE_COPY and over 5 GiB free. The archive copy matched all 15 manifest rows and 14 configured keys. Run npm ci, then the commands at the top of the join logs and npm run build:play. From the clean merge run node /path/to/proof/tests/opener-play-visitor/desktop.mjs /new/external/directory left and repeat with a different directory and right. From this proof root run node tests/opener-play-visitor/check.mjs; from this folder run sha256sum -c SHA256SUMS.
