# B15238 — controller lamp acquisition, 300 mm seated lean

The unchanged reach check now passes; the separate drawn approach is NOT clear. On Q 7594175b506ef163df656bebf353d59ac9411f7e with change bccfd807e50f9e67bfc90636486af18204abfcd3, the seated left controller can pull the lamp without the wrist exceeding 560 mm. One synthetic path, not hardware, not mesh proof, not a clearance or comfort sign-off.

## Scope and attempts

- Attempt 1 on P 552e08463ec93f41eaee5fa28526944e5fdf09c2: [B15234](https://github.com/BrandonChurch93/VR-Poker/blob/2f8f37ea5e2524091926a50bb869737074bf7e7b/pipeline/b15234/receipt.md), exit 1 at line 110. No replay. Attempt 2 on changed Q: exit 0. No third visit. No runs of B14808/14817 mouse regather or stock suites; [B14817](https://github.com/BrandonChurch93/VR-Poker/blob/c077bd1e70fa83235f83c8da96b9193faad63590/deliver/looks/B14817/README.md) exhausted all three trials and included stock twice.
- Same probe blob f089a05ed649814cd4747dbedd8a364ee022f0b9, copied from 8c3b6b1ca2a2f7157dacd7d47dc210d3f1f8496a pipeline/b15234/seat.probe.ts to out/work/seat.probe.ts. No test edits. On Q the isolated observer redirects only that probe's bench import. It reexports underFelt and returns the exact result from the real clearances after measuring the post-step world. It writes only its own counters and stdout; no input, game or assertion writes.
- Complete external copy 15/15 verified, manifest 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83. 16 GiB before each npm ci, focused strict tsc (passed), and probe. Command with verified reference copy:

~~~sh
VRPOKER_REFERENCE_COPY="$PWD/out/work/b15238" timeout 60s node --import tsx --input-type=module -e 'import {register} from "node:module"; register("./pipeline/b15238/observe-loader.mjs", import.meta.url); await import("./out/work/seat.probe.ts")'
~~~

## What changed

index.html starts src/ui/boot.ts and src/main.ts; neither sets REACH or BOUND. src/hands/reach.ts takes these from explicit URL/env options. With both off, isBodied → bodyWithHead → headLean → built.ts withHead moves the shoulder with the head, but shoulderFor adds no shoulderPull. Only the controller acquisition path in src/hands/system.ts changes. Given a reachable raw wrist and unreachable upright grip, intersect the horizontal wrist circle about the vertical handle with the arm sphere, selecting the smallest yaw correction with 1 µm rounding allowance. Keep the original pose when infeasible. No global switches, arm, pad grip, input, release logic, thresholds, room or timing changes.

At +18.942178° the wrist reaches 559.999041 mm (P: 586.638718), leaving only 0.000959 mm, not ergonomic margin. Here the wrist starts above the shoulder, so a 60 mm downward stroke shortens reach to 539.531929 mm. A stationary head and shoulder are assumed for this stroke; acquisition does not compensate for later body movement. No lateral drift. Maximum raw/held/pull travel discrepancy 0.000053 mm. Grab 505, click 533, release and swing 561, back at real wrist without shown override by 567. The shown wrist's largest step from acquisition onward was 15.995279 mm. The release algorithm is unchanged, not a claim of identical withdrawal coordinates.

Using the stock analytic outline and skeleton, the room wrist pads close by held tick 6. Tick 512 signed tip gaps thumb −0.034007 mm, index −0.033919 mm. Peak world depth 0.034007 mm; peak grip error 0.000046 mm. **The separately interpolated drawn wrist reports 15.979096 mm transient analytic penetration during the hold.** P has no such observation; no before/after claim for that defect. Do not treat the green reach test as a pass for drawn catch-up.

## P — original probe stdout, red

~~~json
{"start":385,"end":731,"eyes":[0,1.2,0.8999999999999999],"handle":[-0.14,1.23,0.03],"by":[-0.16,1.2,0.12],"arms":{"left":{"raw":0.5075431016179807,"world":0.5866387179849706,"drawn":0.5866387179849706,"heldRaw":0.5075431016179807,"heldWorld":0.5866387179849706,"heldDrawn":0.5866387179849706},"right":{"raw":0.35580893749314374,"world":0.35580893749314385,"drawn":0.35580893749314385,"heldRaw":0,"heldWorld":0,"heldDrawn":0}},"limit":0.56,"lean":0.30000000000000004,"contact":0.09695359714832658,"held":56,"pull":0.06000000000000005,"minHands":0.3780876426148488,"minHead":0.18672620289048367,"under":0,"grabs":[505],"switches":[533],"clicks":[533],"swings":[561],"releases":[561],"changed":0,"violations":0,"miss":0,"on":false,"level":0,"pulls":1,"finalHolder":null,"finalEye":[0,1.2,0.9],"finalWrist":[-0.25,1,0.55],"finalPending":"ante","step":5}
~~~

## Changed Q — original probe stdout, green

~~~json
{"start":385,"end":731,"eyes":[0,1.2,0.8999999999999999],"handle":[-0.14,1.23,0.03],"by":[-0.16,1.2,0.12],"arms":{"left":{"raw":0.5075431016179807,"world":0.5599990414374026,"drawn":0.5599990414374026,"heldRaw":0.5075431016179807,"heldWorld":0.5599990414374026,"heldDrawn":0.5599990414374026},"right":{"raw":0.35580893749314374,"world":0.35580893749314385,"drawn":0.35580893749314385,"heldRaw":0,"heldWorld":0,"heldDrawn":0}},"limit":0.56,"lean":0.30000000000000004,"contact":0.09695359714832658,"held":56,"pull":0.06000000000000005,"minHands":0.3780876426148488,"minHead":0.18672620289048367,"under":0,"grabs":[505],"switches":[533],"clicks":[533],"swings":[561],"releases":[561],"changed":0,"violations":0,"miss":0,"on":false,"level":0,"pulls":1,"finalHolder":null,"finalEye":[0,1.2,0.9],"finalWrist":[-0.25,1,0.55],"finalPending":"ante","step":5}
~~~

## Changed Q — separate observer stdout, metres and degrees

~~~json
{"samples":56,"yaw":18.942178441343266,"bottom":0.5395319290003233,"maxTravelError":5.298632133055037e-8,"maxXZ":0,"maxGrip":4.625839871265912e-8,"maxDepth":0.00003400719290971334,"maxShownDepth":0.015979096436462736,"close":6,"openAfter":0.0001458453805512558,"maxJump":0.01599527895692977,"returned":567,"events":[{"tick":505,"reach":0.5599990414374028,"travel":0,"fit":{"thumb":0.007847350551129567,"index":0.007836529986019287,"depth":-0.004352574894027633,"gripError":4.625839871265912e-8},"shown":true},{"tick":512,"reach":0.5599990414374028,"travel":0,"fit":{"thumb":-0.000034006747474770935,"index":-0.00003391907699280654,"depth":0.00003400719290971334,"gripError":4.625839871265912e-8},"shown":false},{"tick":533,"reach":0.5457056483480631,"travel":0.04000409999999999,"fit":{"thumb":-0.000034006747474770935,"index":-0.00003391907699280654,"depth":0.00003400719290971334,"gripError":4.625839871265912e-8},"shown":false},{"tick":560,"reach":0.5395319290003233,"travel":0.06000000000000005,"fit":{"thumb":-0.000034006747474770935,"index":-0.00003391907699280654,"depth":0.00003400719290971334,"gripError":4.625839871265912e-8},"shown":false}]}
~~~
