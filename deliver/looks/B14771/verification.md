# B14771 — two reserve grips paid together

December 20, 2026, Mountain Time. Product `agent/pot-flight-b14771`, commit `05e1634f7a0d81d3f42a8f6badfa99817d4a96e2`, tree `47bb4b589c0fb4505e953a352d3096783288d782`. The parent is `ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9`. The evidence branch is separate. This is a Node gameplay and drawing-geometry check, not a filmed, headset, pixel or quality review.

## What collided

Vince's raise was found by the ordered stamped IDs stack.Sal.12, stack.Vince.13, stack.Vince.12, stack.Donnie.11, stack.You.8, stack.You.11. In the measured capture the action began at 61012. The grips touched at 61028 and 61036. Both released at 61080 as two distinct columns with centre heights of 755, 749 and 743 mm each. The independent clearance calculation put all six centres at 801 mm on the third through fifth steps after release. Horizontal projection alone was not the problem: 108 pairs across ticks had positive volume overlap. Face-to-face contact at 6 mm is legal.

The higher landing in a pair can arrive before the lower one. The drawing now moves both grips together while separating them into layers ordered by the destination height, retaining the vertical order within each grip. It turns and spreads the pieces only after vertical separation, then brings the lower piece under its cover in time for the first touchdown. A final slide within the gap between heap spots ends on each piece's own tick. The fallback remains in place for incompatible or incomplete groups, short routes, rolls broken in hand and taller standing obstacles. No new world fields or changes to held poses, cash movement or clocks.

## Replay

Use Node 20.20.2, Vitest 4.1.12 and the lockfile. The sparse checkout excluded references. The approved tree was archived under out/ap before use; the copied manifest passed 15/15, configured keys 14/14. V1, T and H3–H5 were read as copies. VRPOKER_REFERENCE_COPY points to the verified copy, not to a protected path.

Run the same added tests on both trees, with only tests/pot-flight added to the original. For the separate script, run from the tree being measured and set PROOF to this proof directory. Each test or script registers all three givers with the shipped bodies, reads the sound list and starts night.first in capture mode with autoplay. The final command intentionally reproduces the partial-giver setup.

```sh
node_modules/.bin/vitest run tests/pot-flight --maxWorkers=1
node --import tsx "$PROOF/trace.mjs" rough 1987
node --import tsx "$PROOF/trace.mjs" film 1987
node --import tsx "$PROOF/trace.mjs" rough 3
node --import tsx "$PROOF/trace.mjs" rough 3 partial
```

Baseline, 195.24 s: 2 passed, 2 failed. Both tiers failed on Vince with 108 in-group pair-ticks, 130 uncleared stack-pair intervals and three endpoint contacts against roll.Vince.0 on the first tick alone. No held or outside stack intersections. Both Donnie tests passed with Sal's giver registered.

Initial final-code result, rough Vince: zero of all three counts. The separate trace measured 10,380 stack intervals and 7,200 prop intervals from release through the last landing, including already settled members. Uncertified prop intervals fell from six to zero. Sweeps use linear centre travel and interpolated rotations, with recursive separating bounds on flat stack boxes and flat/disc prop proxies. An uncleared interval is not necessarily a collision; this does not model the full meshes or independently simulate a between-tick physics state.

The 88 reads ended at 61100. In original ID order the pieces landed at 61096, 61100, 61098, 61093, 61098, 61097 on both trees. The largest step was 59.2284 mm including the held portion, first step alone at most 58 mm. Before/after SHA-256 values in rough:

| Trace segment | Original and revised unless specified |
| --- | --- |
| Nonempty game happenings through the last landing | 2ac521e1be114b73f2264eef562d838787ac79f315e5f0806c10b704011d4f9f |
| Complete game state and all physical stacks and rolls in window | 4aa0f988139b24bf511c5f44a17499397f4199ffc4589623c939f41f433b1963 |
| Visible IDs after away/man and hidden filtering | e4de1816892e409d9308847d5e503efa62cd8b9cfae56d82bcc9f22f43550447 |
| Drawing records through release | 735b3cd56f5c847e78343548bbafc1d650feba9b099ca23ee5459bac79cb9afc |
| Hand_R world matrix | a6bfc6a52c26cfd795f93af940631c6182ad5aa1fd3a23d8ad692f6627cc03c6 |
| Landing positions and rotations | dde6385e2655816b6bd85400a0319c01ba4996f84079c66fe27e9dc0c691e924 |
| Flight only, original | f89ac1efb9f2e381a60e2baed037cd8e8a0f967eacba27e47b879c220639305b |
| Flight only, revised | cd90ac937b5dff26f1a02810094050d71dc240bddf303aa9f24ba1722c2014b0 |

## Separate Donnie observation

In the two-giver setup, stack.Vince.14 was touched by Donnie at 81664 and released at 81692. Sal's next ante, stack.Vince.29, had a world path from 81695 and action stamp 81696. Without Sal's giver, that stack crossed Donnie's at 81709–81711, including Donnie's landing, leaving three positive-volume pair-ticks and three uncleared intervals. This partial setup remains unresolved. With Sal's actual hand registered, .29 still stood at approximately (-261, 809, -283) mm during Donnie's landing. The two bodies did not cross then. No production exception for this fixture. Historical reserve tests and their timing pins remain untouched.
