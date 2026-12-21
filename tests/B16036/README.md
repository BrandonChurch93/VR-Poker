# B16036 — Physical shop sound positions on R

Product only: 457c14c1bc20680020fc1f01e37efbed7a522dcc, direct child of R 3aac0ae8f17139aab6d6deba5c8840052cbc8451. The four changed paths are under src/shop only. A weak map carries copied physical coordinates from the accepted action to its own effect hooks. No fields added to actions, hooks or world rows. Existing room clamp and fallback retained.

The prior physical controls (B15337 quarter.test.ts:135–149, man-contact/first.test.ts:90–108, touch-answers/live.test.ts:216–224) check incidence, timing or attribution, not these incoming coordinates. This proof does not repeat the loose-quarter flight or full man-contact matrix. Both starts used fixture blob fb7341c01704f54fc0ec325fd4ce761ad1c9eebf. History and clean R prep PGID 21366, budget 25/50 s, finished inside budget; exact prep time not retained. 17 GiB free before each start. Process group deadline includes two seconds between TERM and KILL. Logs retain output including failed assertions and skips, minus colors and trailing whitespace.

## First start — red.log

Pushed fixture commit b7c82e6c77caec3dcf4b123b132d3b8141e4985b directly on R. Red receipt f91227412cef7cd3bec1bc2f7d346c07da4286ec. PGID 21903, 45/90 s, actual 17.129 s, exit 1, three controls passed and two live checks failed at the coordinate comparison.

    node_modules/.bin/vitest run tests/B16036/live-at.test.ts --no-file-parallelism --maxWorkers=1 --retry=0 --reporter=verbose

## Second and final start — green.log

Product commit above (tree ad6e5e5a7968b698ccfa5f9abc78f8ae8d4b3d27) plus only the exact fixture staged. PGID 22886, 110/220 s, actual 22.725 s, exit 0. Five fixture tests, nine tracking-return tests and one rail-strike test passed. 165 unrelated by-hands tests excluded by line selection. No third launch.

    node_modules/.bin/vitest run tests/B16036/live-at.test.ts tests/shop.tracking-return.test.ts tests/shop.by-hands.test.ts:553 --no-file-parallelism --maxWorkers=1 --retry=0 --reporter=verbose

## Delivered rows

| Tick and sound | Before (m) | After (m) |
|---|---|---|
| 1233 coins.break and coins.scatter, source table | [0, 0.74, 0] | [0.181992, 0.752, 0.548175] |
| 4815 hit.slap, source Vince | [−0.4, 0.74, 0] | [−0.639368, 1.292141, −0.015721] |

All eight logged events matched across starts after excluding at. Only the three positions above changed. Scripted anonymous roll and slap kept table and seat. Donnie's separate outgoing hit kept the cheek or seat fallback on invalid head, once at 64. Rail means the table's own struck.at. Slap means the real right wrist on the accepted contact tick, not a measured skin vertex. This is a CPU sound-event check, not headset listening or a full stock gate.
