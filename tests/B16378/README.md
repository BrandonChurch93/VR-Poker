# Sal's ante rap: joined contact, red on interrupted wrist speed

Base eceb7df972c9a4cd24ce2df2eaf4ec9d8dd18f08, tree 07aba5fbd2abd60ad7f968896f7072b4e811f6b8. Evidence only: candidate.patch.txt records the unshipped right-arm change in the final mixed pose of sal.action.call-the-ante.2 and its surviving cut history. No production files changed on this branch. This is not a green gate or a release recommendation.

The first approach moved the wrist from the lowest measured point alone. It reached the plane but would have passed through the rail or deck. The guard rejected those placements, leaving the hand airborne. See diagnostic.log, the corresponding diagnostic.patch.txt relative to the base, and the initial proof at 75f08ea82d23b3ef31637e4a0dac314f8c5d5502.

The measured revision guides the wrist across the table, pitches the fist and retreats from the packet using the full low finger patch. The money guard remains in place. The final adjustment tests the resulting hand, forearm and cuff against the table, packet and standing props, and restores the guarded arm if both candidates are obstructed. Cut history retains a diminishing correction on the last actually carried step. It never schedules a future down.

## Focused geometry and sound

Following B16367, the game step emits one ante_called at start minus two ticks. Sal's autonomous business waits. All other systems run, including the puppet, its history, the sound log and the table. No play override. Hands 2/5/8 use seed 47 + hand and starts 60/80/100. Additional hand 2 cases queue a lean at tick 8 (incoming), 83 (cuts before the first tap) or 91 (cuts after it). Controls 1 and 3 are silent. Both disk tiers are joined, seated and drawn on cloned worlds every tick from start −1 to +84. The whole-body bone hashes at +28 and +52 agree on direct and forward reads; the +28 hash agrees after seeking back from +52.

Millimetres, rounded to .001. Height is the lowest dominant right-hand skin vertex above the felt inside its disk. Gap is Euclidean distance to the unchanged seat cue at [0,740,−400], not just vertical separation. The nearest sampled vertex is not the lowest vertex.

| First down | Height | Nearest gap | Lowest gap | Lowest vertex XYZ |
| --- | ---: | ---: | ---: | --- |
| Rough, hands 2/5/8 | 1.500 | 39.276 | 51.984 | −47.757, 741.500, −420.479 |
| Film, hands 2/5/8 | 1.500 | 39.281 | 55.855 | −45.156, 741.500, −432.839 |
| Rough, incoming lean | 1.500 | 43.731 | 61.935 | −46.559, 741.500, −440.815 |
| Film, incoming lean | 1.500 | 39.871 | 64.883 | −44.014, 741.500, −447.647 |

The first tap is still a blend. The second is also 1.500 mm above the felt when actually played, with no second cue. Both downs are little_2_R. The regular hand 2 up/down/up/down heights are 70.750 / 1.500 / 54.000 / 1.500 rough and 70.900 / 1.500 / 54.000 / 1.500 film. A single cue plays at 88, 108 or 128. The early cut has no cue or tap; the later cut keeps only the first. Sound location remains spatially separate, not a 5 mm match.

Minimum sampled arm clearance was 1.500 over felt, 15.224 over rail and 4.000 against the prop boxes including the packet. The probe uses THREE skinned vertices with full weights, dominant hand membership for the hand, and greater than 1% influence through forearm or hand for the arm. Rail and felt are sampled at vertices. Nearby table props are oriented boxes; the signed box margin is the maximum per-axis excess. The squared packet is treated as one full deck. No triangle intersections, other pile layouts, playback, night, rendered look or headset claim.

## Four failed assertions

The largest adjacent right wrist motion on uninterrupted calls and incoming lean was 58.233 mm. Both outgoing lean cuts exceed the strict 60 mm target between lean steps 5 and 6:

| Inbox tick | Crossing | Rough mm | Film mm |
| ---: | --- | ---: | ---: |
| 83 | 104→108 | 66.972 | 66.974 |
| 91 | 112→116 | 62.916 | 62.917 |

On film the early cut jumps in Z from −435.938 to −502.030 mm; the late cut from −438.159 to −499.947. No assertion was removed or threshold relaxed. The active driver was archived unchanged outside stock discovery after the run. There were no further attempts.

## Raw record

Three starts; each had at least 5 GiB available immediately beforehand. No render, build, broad gate or night. Logs include free bytes, wall times and input hashes. Detached reference manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified; first ad hoc reader split names at spaces and was replaced by the checksum reader on the detached copies before checkout populated the worktree.

- setup.log: estimate/timeout 60/120 s. Fresh npm ci --ignore-scripts --no-audit --no-fund, 8.018 s, exit 0.
- diagnostic.log: 100/200 s. Focused Vitest driver, 13.925 s, exit 1.
- final.log: 150/300 s combined, 24.642 s, exit 1. Vitest 15.601 s, exit 1. Separate free-space check before tsc --noEmit --pretty false, 8.996 s, exit 0.

Command on the driver before archival: node_modules/.bin/vitest run tests/B16378/contact.test.ts --maxWorkers=1 --no-file-parallelism. Driver SHA-256 94b073fe5a5d2087ab1fd1c0f58b676601bdf81c07b4c31c368611a8cda66828. Production SHA-256 16d49b2aa705709c16bd158b179ff590b56ca68087a060c3843131fd03693aed. Final log SHA-256 6da531d087cac0eb9bab2a3f57d0d49c525edf791aa6863b947c408d38a36bf0.
