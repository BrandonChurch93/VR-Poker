# B16349 — prior action cut vs current jacket interruption

Only the grabbing hand is the sound target. A bare midpoint between hand_R and
middle_1_R on the current top-up step is carried by the drawn pose. This is not a
promise that skin touches fabric. No stock writer ran. The branch descends directly
from 7d9b356a5f3326a2355761e26543a03d5d67b8e2 (tree f1690d11865187509e6607e1c4bf169d359c08c7),
itself one commit over bd0e3a57c570cd43c85cbe808516df32c30cc2d4.
The B16347 red probes remain unchanged, not rerun and not part of this pass.
Only src/sound/jacket.ts changes in production relative to the direct parent.

## Distinct histories and the guard

- puppet/system.ts:715,747–788 records the predecessor at the action start. Its
  cut flag lasts the whole action. Sal's built/man.ts:1924–1945 and built/plan.ts:517–546
  instead stop ordinary blending after at most nine puppet steps. A sip can still
  be coming home then (plan.ts:435–485,598–625). A time threshold alone is unsafe.
- In the paired fixtures a normal puppet inbox asks for lean back with args
  ["pleased"] at tick 8. The reaction begins at 12. A man_tops_up event at 58
  gives the top-up start 60, first cash stamp 59. For Sal the lean was due to end
  at 100. It was interrupted at 60, its mix remained through 95, but both actual
  rigs show only the top-up step 10 at grab 100. A sip starting at 12 interrupted
  at 60 still mixes at 100. Compare 16349-settled.log:13,48,86,95,133,144. A sip
  interrupted earlier at 24 and an early cigar puff are also rejected even when
  settled. Donnie and Vince retain their cut veto even when their poses settle.
- jacket.ts:33–50,65–89 admits only Sal's tested line-free lean-back variants 0
  and 2 with aligned overlapping times, exact span and matching cutOf, before and
  both history heads, a single short history entry, no homing and no remaining
  blend on the previous and current step. All current mark, pose, authored Sal
  look, actor and fresh 20-stack checks still apply. Prior args are preserved in
  pre, not available in the puppet's cutOf itself. Unknown cuts keep the seat.
- The table's mvCut is different: it names an interruption of this very move.
  Real subsequent orders normally queue (puppet/system.ts:1433). The negative
  control splices a different actor history into a saved frame two ticks before
  grab, then uses the actual stampMen. It is not a claim of a normally reachable
  game interruption. With the action gone there is no mark; restoring only the
  actor leaves all 20 stamps cut and the public mark falls back to the seat.

## Evidence

The 21 compressed JSON fixtures in worlds/ are the regression evidence, not
runtime inputs. Each contains key, seed, prior, pre, start, grabWorld, rows and
digest. For example, inspect worlds/Sal-0-lean-back-60.json.gz after gzip
decompression: pre.tick=59 and pre.men.Sal holds the preceding action and args;
start.tick=60 has cutOf, before, befores and beforesLong; grabWorld.tick=100.
The two short cases use ticks 23/24/64. The generator is transition.test.ts:41–85;
the engine steps at most 101 ticks a fixture. Only the single game event is
supplied, autonomous business delayed, existing rolls removed and 0/1/2 initial
stacks retained. The actors, table, list and sound system otherwise run in order.

Both tiers were measured from joined GLBs with their reach givers. The 42 pairs
of irregular direct seek vs forward and repeated draw all differed by 0 mm.
Among 24 accepted poses the maximum cue error was 0.024404 mm. The other 18
poses were intentional seats. Of 48 additional side aims, 24 Donnie/Vince poses
were within 0.005760 mm and 24 Sal targets fell back. The separate nearest
triangle measure to the palm midpoint on accepted poses is 76.38–76.77 mm for
Sal's jacket, 45.81–48.98 mm for Donnie (rough has sleeves only; film also has
jacket pieces), and under 0.173 mm for Vince's jacket. Not a contact or visibility
test. The bare offset and easing checks are independent of audio.

Across 21 matched final-world JSON hashes with just the jacket at nulled, no
other state or event delta was observed. Only three Sal lean-back positions
changed (old piles 0/1/2: 292.772/286.761/288.373 mm errors before). This checks
the output, not an instrumented RNG trace. All 21 logged seats and palm positions
matched FakeAudio panners and the offline source with no dynamic track. A fixed
listener, dry shipped 36-tick mix per row gave 604,518 above-threshold samples
and maximum normalized stereo split error 1.074e-7 or less. No device audition.
Controls also cover 168 individual corrupt stamps, wrong ticks, source and clock,
carried objects, gestures, inconsistent cut histories, missing histories, homing,
line and target overrides. See transition.test.ts:96–157,206–256 and stereo.ts.

## Three starts

1. 16349-prep.log: pin and 15 verified ignored copies, 90/180 s, 0.405 s exit 0.
2. 16349-pairs.log: baseline.ts.txt as transition.test.ts on parent, 120/240 s,
   24.750 s exit 1, typecheck 0. The 5 mm Sal failures at lines 829–857 were
   real. Separately the pre snapshot was one tick late: puppet/system.ts:1034
   writes T=tick+1, so #2's prior field is already top up. #3 takes it at T−1
   and verifies it against the same cutOf; no change to timing or tolerances.
3. 16349-settled.log: 150/300 s, 27.151 s exit 0; one focused Vitest regression
   passed in 18.567 s wall, npm run typecheck exit 0 in 8.541 s. Both validations
   used B16349_SAVE=1 node_modules/.bin/vitest run tests/B16349/transition.test.ts
   --maxWorkers=1 --no-file-parallelism followed by npm run typecheck, with a
   shared hard timeout and free-byte check before each. Run 3 records new
   snapshots under ignored out/work/B16349-settled only when that flag is set.
   Exact hashes are in the logs. No fourth start.
