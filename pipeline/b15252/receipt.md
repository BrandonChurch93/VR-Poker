# B15252 — XR shoulder handoff and attached watch

The live GLB check went from **32/64 arm mismatches to zero** at the original 0.1 mm limit. The same wrist now carries the head-relative shoulder through both tiers' arm rig, dial seat, hit geometry and clearance calculations. This is a synthetic input and geometry result, not rendered pixels, an actual press, a physical headset or complete glass clearance.

## Provenance

- Base Q 7594175b506ef163df656bebf353d59ac9411f7e. [Source only](https://github.com/BrandonChurch93/VR-Poker/commit/70934e4be10150a28a0cad1972df6517e55999ef) 70934e4be10150a28a0cad1972df6517e55999ef. No lamp work, API input changes, new global flag, material, rig dimension, tolerance or camera rule change.
- [Attempt 1](https://github.com/BrandonChurch93/VR-Poker/blob/23b0ef5168cd1001ea3d2372ac7762583e9e4547/pipeline/b15250/run.log) RED on Q, B15250. Attempt 2 on changed source exit 0; no third invocation or old stock replays. Identical [probe](https://github.com/BrandonChurch93/VR-Poker/blob/f43e3abc21b49895080e5d324b7b4a486471f501/pipeline/b15250/wrist.probe.ts) copied to out/work/wrist.probe.ts; git hash-object 85d66e531f9fe855b31f02b5fdcff5e857a27b6c. New combined output run.log SHA256 100e57221283ccf2eb45ba57211e96ac527fc08499831693f67d636bdca46dc5.
- Complete external copy verified 15/15, manifest SHA256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83. 15 GiB available before each of npm ci, focused strict tsc (all changed source, observer, probe and Sal declaration entry; passed), and single diagnostic. No full suite or release claim.

~~~sh
VRPOKER_REFERENCE_COPY="$PWD/out/work/b15252" timeout 180s node --import tsx --input-type=module -e 'import {register} from "node:module"; register("./pipeline/b15252/observe-loader.mjs", import.meta.url); await import("./out/work/wrist.probe.ts")'
~~~

## Result and interpretation

Sixteen snapshots through the original live engine and both shipped editions, controller then tracked joints, mouse controls, seven prior wrists per sample. At both leaned raised-watch samples (ticks 362 and 669, head offset +85, −45, −215 mm), left forearm endpoint / elbow ring witness / cap-center error changed from 206.659 / 209.673 / 230.087 mm to 0 / 0 / 0; right from 22.054 / 21.705 / 386.176 to 0 / 0 / 0. Leaned rest, loss and handover break likewise now agree. All root wrist errors round to zero. The seated, near, mouse E and returned mouse rows match the previous log byte for byte, including the pre-existing mouse E watch offset of 9.934 mm. It is not an XR fix target.

The original probe intentionally keeps computing the old watch math on a bare wrist. Its watch and button fields are therefore differences from that legacy frame, **not** a post-change UI misalignment. For example, near leaned film the UI and actual bone both moved 18.196 mm away from that frame; the button moved 20.082 mm. The fourth watch value, actual vs intended strap displacement, drops from 27.599 rough / 27.574 film to zero.

The separate observer redirects only the probe's words3d import. It runs the production draw once and reads the resulting UI and GLB before returning; no inputs or world state edited. Across 24 XR tier observations the maximum UI-to-strap displacement (rough nearest emitted watch base vertex, film case group origin) was 0.000034 mm. Maximum difference between the actual forearm's watch top and the marked hit center was 0.000002 mm. No boundary faults: the dial accepted ±21 mm and center, rejected ±23 mm at the unchanged 22 mm limit. The separate marked real-dial center and outside point also classified correctly. This does not exercise a timed watch action or prove all transitions.

Glass guard: 96/96 old and marked arm lines had every expected ball at its original or greater radius. Previously, correcting only the arm would put sampled near left rigid cloth up to 119.215 rough / 123.545 film mm outside the old guard. With the added leaned left line this is 8.987 / 10.322 mm, identical to the seated baseline. Existing proxy undercoverage remains; no claim that all cloth lies within the proxy, no purchased-glass replay.

## Source boundary

The poser keeps the current withHead flag just as the seven historical wrists already did. xrArmPose reads the per-world marker without mutating hand input. watchWrist chooses the presented XR forearm for film, rough, UI bounds, focus geometry and the button; help labels remain relative to the original hand, while recovery still compares the current and previous measured fingertips with the real dial. No change to watch timing, source recovery or threshold logic. Glass retains the previous envelope and adds the marked XR left line. UI sleeve bounds use the same per-world marker. Camera and focus selection rules remain as before; only the watch position provided to them changes.
