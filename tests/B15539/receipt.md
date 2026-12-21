# B15539 · Rejected at the first knot

The bounded trajectory at flat (0°) reduced wall depth but failed two independent contact requirements. The right rough thumb pad remained 0.334555 mm off the glass while a thumb sphere crossed the round proxy by 0.021171 mm. No coefficients were emitted or adopted. This rejects the proposed fit, not every possible grip.

## Start and immutable evidence

- Numerical authoring 3/3, including B15442 job 90497 and B15530 job 31254 (import stop). B15531 supplied only the missing tracked inputs and a static inventory. No retry or later probe.
- Generator f5a06368b7ebbe5ca7b292bef90141352bf53124, tree 503ccd2460ee627328bda557665d8ae30a7fa2a2, clean before and after. Both B15530 manifests on evidence commit 144bc7d177eb5b760426bdf17fd50394e2761032 verified 414/414, installed versions 123/123 matched the lock, complete external copy 15/15, lazy fetch disabled. Free space 10,523,443,200 B.
- Job 57334, Dec 20 2026, 21:43:07.228011114–21:43:11.651590406 MT, 4.423579292 s, exit 1. Estimate 240 s, hard stop 480 s. The command below records the invocation, not permission to repeat it.

      timeout 480s node_modules/.bin/tsx pipeline/look/bench/hands_tools/whiskey/bake.ts

- Original unsanitized streams, time, preflight and status are preserved byte for byte. raw.stderr: 134,580 bytes, SHA-256 4e58774a2f3bd1a66240107992b0b53c8753ba8a43eb4eebe4af9338e6c67265. law.stdout: empty, SHA-256 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855. preflight.log: SHA-256 9357fa9580cd8351d838e48b07752007aee739c9113f6122409b8960f4a5ea11. Files start and end are UTC; status is the original exit record.

## Measurements

raw.stderr line 1 records four rigs: 6,649 / 6,723 rough and 70,694 / 70,858 film clay vertices (left / right), 69 quarter-link spheres per hand, 768 / 1,152 bottle triangles. Lines 2–20 are stock controls, including both endpoints of a single period. Only 78.75° met all requirements across hands and tiers at these 19 controls. Its least round-link clearance was 0.036162 mm; film wall-sphere depth was 3.924588 mm. This is not permission to snap to that angle.

- Flat stock: film index sphere 23 reached 5.130102 mm; worst clay was 4.677254 mm. All four thumb pads missed. Stock round links were clear.
- Nominal left 36.987414°: left film thumb root vertex 51001 reached 7.236523 mm (triangle 81). The deeper 22.5° stock control reached 7.420299 mm at left film vertex 50949.
- Retained right +10.347992° (relative 79.652008°): right film clay 3.297257 mm, but index sphere 25 reached 4.104491 mm on triangle 82. This explains the conflict between the earlier clay success and the additional sphere limit.

Line 21 is the only proposed knot. The YZ registration was +0.500000 / −0.425835 mm. Depth is positive inward; pad gap is positive outside and negative on contact. Dimensions are mm. The independent round sphere clearance must be nonnegative.

| Hand and tier | Max clay depth | Max sphere depth on wall | Thumb pad gap | Round sphere clearance |
|---|---:|---:|---:|---:|
| Left rough | 3.798954 | 3.598286 | +0.309756 | −0.021171 |
| Right rough | 3.840171 | 3.598286 | +0.334555 | −0.021171 |
| Left film | 3.923897 | 3.873609 | −0.029199 | −0.021171 |
| Right film | 3.878629 | 3.873609 | +0.035942 | −0.021171 |

At turn 3 and axial 73 mm the right rough pad witness was vertex 6758 against triangle 74. Its directly measured signed gap across turns and extreme heights was +0.3345547950 mm. Thumb link 11, radius 11 mm, failed the round constraint on every rig. The original and translated seats still passed. Line 22 records the rejected interval [0°, 0°], margin −0.3345547950 mm against required +0.002 mm. These are physical misses, not just a reserve shortfall. Lines 23–25 are the stop. No next fit, interpolation certificate, serialized reader, approach, handoff, elbow, pour, return or gameplay evaluation followed.

## What would be materially different

At full wrap, skeleton.ts fixes the thumb base spread and couples both distal bends to one curl. Moving the whole registration or squeezing harder cannot be assumed to close the pad while clearing the adjacent link. A separate design question is whether the existing thumb base's lateral opposition axis can steer the flexion plane independently of distal flexion, with the same skeletal and skin pose, fixed wrist and seat. That axis was not a variable in B15442's X-only thumb work or this scalar-curl fit. It would require a separately reviewed joint and transition contract, not extra solver iterations or a relaxed proxy. It would not itself fix the index contact or the pre-close path. This numerical authoring effort is closed.
