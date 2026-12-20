# B14860 — independent release receipts for paid darts

Clean product a0bce09f6b825cbfd8333f1a7fbfd18f2b13e769 changes only src/shop/hears.ts. Parent eab293b9239be32056698bb09ae040b5aeed3959 adds only tests/use-matrix-b14857/receipts.test.ts from 652291294ff799e24721defa4809ad82d43636cf to 38e997c594931fa304039cd215a06a8a0c700400. Receipt blob c05b9090c31a4b56c70bbf9893ea40e59c5bcb14, SHA256 1daab0d87b6fa83dc16f4a5357398f857e63ee0f951b898d8a7bef17b87735b6. All later checks have the same src tree 40a1e90dbef07f6976a24e934ee63d8df23443f4.

## What changed

The table stamps a paid piece at pickup, not at launch. The hands replace lastHeld on every later release. A hit therefore lost its original thrower when the same hand released a second dart. The previous cracker work (be1502f94) tracked only detached singles, and c90346d25 addressed board sticks rather than responses.

The existing night flight map now also stores two structured dart key forms, distinct from plain made-row IDs:

- A grip key encodes dart, piece ID, order, table pickup tick and side. The value is the last tick that the physical held piece and the tracked hand agreed with the pickup stamp. Holding updates the same entry. Launch requires that exact observation on the preceding tick, an empty tracked releasing hand now, matching current release, no recovery or directed placement, and a free, awake airborne piece. Launch consumes this grip entry.
- A flight key replaces the side with null and stores the release tick. It does not depend on the hand remaining empty. The first hit or landing consumes that specific entry, including a miss. A nonfree, sleeping, away or path-driven piece loses its current flight entry. A new pickup stamp makes entries for an older pickup unreachable even if the older key is not deleted at regrip. No historical lastHeld fallback for a paid dart in the live reader.
- The existing per-tick map sweep precedes the reader. It removes future entries and ages greater than three seconds (180 ticks at 60 Hz, inclusive at 180, expired at 181). Missed grips and obsolete keys therefore persist only within this window. Each hand can refresh one grip or launch one piece per tick; the bound depends on the window, not night duration. New-night and system resets clear the map. No changes to catch timing, sound, temper, other thrown kinds, controls or physics.

## Verification

- Independent red: 5dfac8ac790fb05c971b64be9360ce76677a44fc, deliver/looks/B14857/traces.json, group 652291294. Single control correct; neither subsequent-release case had a response. The separate original 643203545 strictly earlier timing assertion remains red, neither edited nor replayed here.
- dartgreen1.log: vitest run --maxWorkers=1 --reporter=verbose tests/use-matrix-b14857/receipts.test.ts, 3/3. Compared with the saved red traces, control unchanged and both other first trajectories and impacts identical. First piece released 1052, Sal hit 1074 at 2.243950830809357 m/s. Other piece released 1072 or 1074. First piece caught, one throw heard at 1074, catch.palm and use.darts.hit.sal at 1075, game delivery 1076, temper 0 to 1.
- dartby1.log: three original darts cases selected from shop.by-hands passed. Separate tests/dart-hearing/flight.test.ts checkpoint ca26a6a200da538dc2f8beff0cdaea6021f91694, dartcontrols.log 23/23. npm run typecheck exited 0 on product and additive controls (darttypes1.log, darttypes2.log).
- dartstock1.log (summary): stuck 9, loose cracker 3, quarter flight 7, dice provenance 19 and live floor recovery passed. Initial combined run had missing Sal model and a live-turn timeout. Included tracked public assets and ran unchanged shop.dartserve alone: 28/28 passed (dartserve1.log summary). The timed-out shop.darts-live-gap turn case passed alone in 29.686 seconds under its original 30-second limit (dartgap1.log). These were separate results, not a combined green exit.
