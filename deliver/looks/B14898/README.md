# B14898 · Who actually got the drink?

TABLE base 5e4f35fc8df6a6d91b3171079c5a0dc5715c05e6. Before changing SHOP, 47a07916462da9e7a6a73d0d5dab3f13a3c42ab5 added a finger-driven live-night comparison. Product 915613f13b95e341eb8f988b80b6a7d22b788386 changes only src/shop/hears.ts. Candidate b5f82389552b5e5c337aee2a9b671269378f560d adds controlled checks. Logs identify the clean tree, disk headroom and exact scope of each run.

## Observation

The B14881 away tilt spills onto rail and floor, not Vince. In red1.log, 11 measured ticks from 2474 to 2484 carry zero litres to a man. Nevertheless Vince goes to step 3 at 2474 and takes bought.1 at 2680. A different aim based on B14894's directed pose actually delivers liquid and passes. Only these two trials were selected before the fix.

The reader now checks the held vessel's current delivery and flow ticks, exact recipient and finite positive litres. A measured miss cannot fall back to proximity. Drainage can reach someone after the last displacement spill. Legacy unmeasured rows retain their old path. No changes to TABLE, HANDS, timing, the step-three grip rules or prior tests.

In first-candidate.log all five simulated live trials pass. The away glass gives no drink or take. The directed paid glass sends 0.005 L per tick to Vince from 2473 to 2485; one answer takes that same continuously held glass at 2679. Release at 2541 or release then retake at 2555 leads to a dodge at 2679, never a take. The stock glass gets a dodge at 2672. These are finger and wrist inputs to the engine, not headset or mouse validation.

## Failures retained

The unchanged room.shaders checks on b5f823895 passed both tiers in 314.16s, with rough 142 compiled / 71 linked and film 216 / 108. Neither tier reported any shader, console shader or GL errors. The clean runs used verified external whole-directory copies of the approved references.

The first candidate passed 20/21. The one failed controlled assertion expected a fresh beer at tick 91 despite a suppressed restart at 61. Only 30 ticks separated them, short of the 60-tick gap. No game change was warranted.

The clean join 09166c16aea81b5333ab314246c67464ea23f2db combines the candidate and B14895 9c011b8db060f7c3e72f1151c532ea9d6d5e97cc. Its hears.ts blob is 8237edb2b50a135bdbedf1917e409f85b7af5c5a. On that join only the new stream.test.ts changed in e84b66da0b7aa8d5f055f21d3616a6ae8632c456. The dry beer still must restart at 91. A separate beer suppressed at 61 and 91 must restart at 152. All 17 controlled tests pass in stream.log. Only that file was run on the join here.

On the standalone candidate, adjacent.log records 60/62. Both original pour-hearing/spacing cases fail with no Vince events; the legacy flow tests and all 13 paid-glass source guards pass. The frozen.log run records 0/7 in the unchanged paid-glass-b14881/pour.test.ts: four glass, two whiskey and one beer trials reach flow but hit stays -1. These remain open, not waived or retried. The new directed trials do not establish live aimed beer or whiskey. No claim for other old poses, full suite or deployment. Typecheck exited 0.
