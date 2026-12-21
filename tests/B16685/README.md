# B16685 — Why the house card stays on the floor

This exact throw is beyond all three men. The original stationary input
does not establish a hidden destination. It therefore cannot trigger
an out-of-view return, and no lift is scheduled. The same card returned
to its exact home on the first eligible pair of projected views.

This is a table-only measurement on 35373ecbd0f383934abd489c02d2d11fc5f13d86
(tree 265ebf3c054b1c852d4e9bff0d84c0fa9b9b5a02), not a fix or a waiver.
The original tests/table.hand-arrives.test.ts:474 failure in B16674 remains
on record. No existing test was changed or run here. B15043 used a different
controller drop. B15332 and B15339 supplied floor rests, not this throw.

## One continuous trace

The new test reproduces the table setup and initial launch at
tests/table.hand-arrives.test.ts:36–46,459–466. It never moves the card
again. It records input ticks starting at 0, not a draw-frame clock.

| Tick | Observed state |
| --- | --- |
| 38 | First on floor |
| 58 | Asleep at [1.696545876641293, 0.0005, 1.8783050096451783] m |
| 58–3599 | Same position, free, no path. Both stationary head readings exclude the floor source but not its home. |
| 3600 | First explicit stereo pair, pitch zero; home not excluded |
| 3619 | Pitch 0.38 rad: both endpoints outside both current eyes, but not the previous pair. No return. |
| 3620 | Pitch 0.40 rad: both pairs clear, deliberately stale tick 3619. No return. |
| 3621 | Same projections, now correctly stamped. Exact return to [0.005, 0.7404999999999999, 0.286] m, matching home rotation. |
| 3621–3661 | Asleep on felt at home |

One house card object in list slot 19 throughout, owned by You. No grip,
man pickup, path or came_back cue. Projected inputs after tick 3599 are
synthetic: 100° square perspective, 64 mm eye separation, pitch increasing
by 0.02 rad per tick with a one-step hold at the stale sample. The test
supplies the matching hands head and feeds matrices to src/core/stereo.ts.
Each eye plane is checked against the full sphere for both places in both
samples. These are not captured headset images or proof of actual pixels.

## Reason for the wait

The floor sweep (src/scenes/table/index.ts:1332) checks farGuide before
comeBack (queries.ts:1576–1619,1684–1685). Neither centre nor footprint is
within player reach. The centre lies beyond even standing height plus
the 0.113717 m card radius by 1.612704 m for Sal, 1.257851 m for Vince
and 0.233676 m for Donnie. A man cannot take this route under that rule.

The legacy stillInputs pose (src/core/world.ts:1414–1422) has identity
rotation at z = 0.9 m. In acts.ts:66–83 it has no inferred lower field
edge. The home depth along the back axis is −0.614 m, not greater than
radius + 0.06 m. Waiting longer does not change that result. With explicit
eye samples, hidden-cash.ts:100–149 rejects stale evidence and requires
both pictures. This distinction is consistent with the unreachable case
in kit/13-SHOP.md:116 and the no-visible-pop rule in kit/02-SUBJECT.md:186.
No evidence here supports a timeout, a forced handback or a visible snap.

## Receipts

- Setup: 5.23 s, estimate/stop 120/240 s, 15/15 detached reference checks.
- Observation: 15.94 s, 90/180 s. At 934ffe509d4680314849c5bba888b46cefa212f5
  the new Vitest case passed 1/1. Combined exit 1: tsc TS7022 on two local
  booleans in the new test. No stock rerun.
- Typecheck only: 9.72 s, 45/90 s, exit 0. The only changes to that test
  were explicit boolean types on now and prior. Stripping those two types
  reproduces the executed source byte for byte (cmp). No Vitest repeat.

Reserve 5 GiB plus projected growth (2, 1, 1 GiB). Logs remove ANSI colour
and trailing horizontal whitespace. Both test SHA-256 values are in the logs.
