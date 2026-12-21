# Sal: measured blade, not just the body of the clippers

No cut or regrowth on Sal. No production edit. The first held turn puts the cutting end back toward the wrist. Even freely turning that entire rigid grip around the wrist would not reach the painted hair at the measured payment shoulders. This does not rule out a different pickup, a new hand-to-handle grip or another animation.

The [raw run](after.log) used the live desktop engine on 96ed6c64, seed 877, night.first, 16:9. No hand injection, state edits, renderer, headset or audio playback. [Harness](blade.test.ts): normal projected fingertip presses at the house card; lean with E, grab, sit back, Tab and release to pay with the other hand. Return to the held tool, E and a moving pointer sweep in Sal's drawn axes, T at sweep tick 51 for clippers, one wheel notch up then down at 60 and 136. No lost ticks. In the grown passes the pointer hit the +0.995 frame clamp. The grey passes stayed below +0.957.

| Route | Purchases | Sal event ticks | Min center gate | Min tooth ratio | In-gate paid samples / painted centers |
|---|---|---|---:|---:|---:|
| grey (R) | clippers, tonic | skin 5987 | .8830 | 1.3387 | 48 / 0 |
| greyLeft (L) | clippers, tonic | skin 5991 | .8826 | 1.2332 | 48 / 0 |
| right (grown) | tonic, clippers, hairspray | grow 6422, skin 7992 | .8940 | 1.2972 | 51 / 0 |
| left (grown) | tonic, clippers, hairspray | grow 6422, skin 7991 | .8939 | 1.2673 | 52 / 0 |

Only interpret blade metrics on the **clippers** reads, not the tonic approach (mode grow). Minima need not coincide. Center gate ≤1 uses the head half-sizes plus 60 mm; tooth ≤1 uses the original half-sizes. The second tonic application is conditional on an actual cut and was never reached. Right grey route then looked up by empty drag, aimed at Donnie's crown and toggled T: use.clippers.mullet.donnie G5.m02 at 6918, mask 4. His shop event is real but the center gate is not physical tooth proof (minimum tooth ratio 1.2802; Donnie also has a mullet box).

## Why simply turning the wrist falls short

On each payment read use the measured shoulder S (shoulderOf plus lean), 560 mm arm and edge center from tool.p + rot(tool.q, CLIPPERS_FACE_M). In the grey right sweep at 6007 the tool center is (129, 59, 155) mm in the head's axes, the teeth (123, −12, 202) mm. The running end points down and away. Wrist to tooth center across paid sweeps spans only 60.6–69.6 mm. In src/hands/system.ts the generic fist keeps the pickup turn; src/hands/sources/mouse.ts broughtPose directs the wrist-to-center vector, not the cutting end. Wheel lift does not select a different grip.

Conservative geometry, in metres. Rotate S − head.p by the inverse head turn into (X,Y,Z). Let D = .560 + the logged wrist-to-tooth length. This grants arbitrary wrist orientation and a straight arm with no other restrictions.

- All grey cells in src/shop/hairmap.json have local z ≤ 0. Across 285 recorded payment reads per side, min(Z − D) was +135.25 mm R, +96.44 mm L. Even the **tool center**, with its own longer lever, was at least 100.03 / 69.59 mm short of that plane in this bound.
- For grown hair inside the ellipsoid, the lower bands through row 8 (zero-based) are likewise behind that plane. Row 9 adds only 15° forward from either side at normalized height ≥1/2. Thus z ≤ .1821 × sqrt(.75) × sin(15°) < .1821 × .225. Min(Z − .1821 × .225 − D) across 300 payment reads per hand: +88.09 / 66.07 mm.
- Rows 10 and 11 have normalized direction height ≥2/3. For normalized radius u from 0 to 1, horizontal distance from the head axis is ≤r u, r = .1821 sqrt(5)/3, and y ≥H u, H = .2429 × 2/3. With h = hypot(X,Z), a distance lower bound is hypot(h − r u, max(0,H u − Y)). At these shoulders h > r. Minimize at u = clamp((r h + H Y)/(r² + H²), 0, 1), then subtract D. Minimum +67.12 mm R at 8017 and +41.23 mm L at 8011.

Even the full blade corner adds at most hypot(18,3) × .17/103 = 30.12 mm. These are limits for actual tooth contact, not a claim about every potential center-based event. Changing a contact rule or awarding a cut just for pointing would not solve the grip.

## Verification record

Three starts including setup. [First trace attempt](before.log) stopped at a numbered-line parse error in the test, preserved in c39eb7b. Final focused strict TypeScript exited 0. Vitest B16849_RECORD=1 ran four nights in 74.07 s, exited 1: the two diagnostic grey routes passed (not haircut assertions), both strict new-hair routes failed at the missing cut. No rerun or softened expectation. The logs retain the failed assertion and dispatched events.
