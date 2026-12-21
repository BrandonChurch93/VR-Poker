# B16021 — First grab of Sal's glass on R: RED

One CPU run, no retry. R 3aac0ae8f17139aab6d6deba5c8840052cbc8451 plus only the fixture at 7a2de29558b22b15434f812a1d227a76bc3ca259 (blob ba1bda7474febcdc43647f398698c4566e782dd9). Estimate 45s, process group TERM at 88s, KILL after 2s, actual 10.735s, exit 1. Disk 17 GiB free. See glass.log (terminal colors and trailing whitespace removed).

    node_modules/.bin/vitest run tests/B16021/first-glass.test.ts --no-file-parallelism --maxWorkers=1 --retry=0 --reporter=verbose

After 30 ticks, one scripted left take then rest. Grabbed tick 128 at [0.219, 0.7825, -0.38], still Sal's on table. One hands.grab.glass.sal, null moment, temper +1 only, no reply attributed to that cue. Opening speech continues. Closest observed Sal L hold marker to glass center during answer: 79.31 mm at read 224. This does not measure finger or mesh contact.

Answer started once at read 148 due 272. Read 252 instead shows 252/ante and sal.action.push-a-bet.1. Only steps 0–25 observed; line 134 fails against 0–30. Exit assertion not reached. The trace still records one player ante at 450 and deal at 750. No product edits, no visual or headset claim.

## Overhead position from the saved pose rows

No rerun. For each answer pose in glass.log, subtract centre from hold in metres, then convert to millimetres. Compare horizontal distance hypot(dx, dz) to 39 mm and vertical distance dy to 42.5 mm (outer radius and half-height, src/scenes/table/kinds.ts:44). The L marker projects inside that footprint above rim height at 11 consecutive sampled steps 7–17, reads 176–216. Horizontal distance 22.39–35.52 mm; height above rim 77.47–84.24 mm. Steps 9–17 are steady at 22.39–22.66 mm horizontal. The closest 3-D sample (step 19) is later, as the hand retreats. This is consistent with a guard over the glass, not evidence of finger contact, mesh clearance or visible coverage.

The grab dispatch was raised at tick 128, during call-the-ante; thing_done bears tick 129. Script shop_events.json:783–787 specifies no moment and temper +1. The answer waits for a free gap; his own ante is mandatory (src/scenes/sal/puppet/respond.ts:104–105,219; system.ts:1392–1406,1418–1475). Kit 13 section 6 allows holding on, pulling back or covering, not theft. A legal interruption does not turn the failed full-length assertion into a pass. Neither the ante nor the glass guard was changed.
