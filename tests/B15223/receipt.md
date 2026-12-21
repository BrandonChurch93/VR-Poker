# B15223 · Signed whiskey contact sensitivity

December 20, 2026 MT. **Reject the perturbation.** A single offline sensitivity measurement, not a product attempt, not an acquisition replay, and not a registered test. MEASURED on 32048829361d3b7c109c439f1029d526a1e6233f (P 552e08463ec93f41eaee5fa28526944e5fdf09c2 plus tests/B15223/contact.probe.ts). No original test, asset, configuration, rule, game code, hand centre, bottle placement or axial turn changed between paired cells.

    node_modules/.bin/tsx tests/B15223/contact.probe.ts

Job 57131 exit 0, 16 GiB free before launch, 90/180 s estimate/timeout. Clean git status. npm ci --ignore-scripts --no-fund --no-audit job 76509 exit 0 (17 GiB, 60/120 s). Focused strict TS 66052 omitted the existing ManState augmentation for heldBusiness (gesture.ts:128,205); 13009 included its declaring module and passed, no code change (16 GiB, 30/60 s each).

    node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15223/contact.probe.ts src/scenes/sal/puppet/system.ts

## Measurement

Both shipped hands, both table_props tiers. Signed minimum of deformed clay vertices to the actual whiskey glass bottle triangles by nearest Euclidean distance and generalised winding. Negative means penetration, positive means every tested vertex of that group is outside, in mm. A positive minimum does not rule out edge or face intersections. Winding residuals below 1e−5. Authored thumb seat is a separate distance, not a substitute for solid contact.

Original curls [0.1235, 0.2185, 0.2375, 0.2185, 0.19475], around 1. Fixed simultaneous opening sensitivity [0.1035, 0.1985, 0.2175, 0.1985, 0.19475], around 0.96. No optimization or multiple guesses. Minima below are original → perturbed; the limiting digit can change. Skin limit 4 mm, seat limit 8 mm.

| Pose | Left rough | Left film | Right rough | Right film |
|---|---:|---:|---:|---:|
| First held offset | +9.22640 → +12.02427 | +8.96343 → +11.73608 | +9.23013 → +12.05998 | +8.96028 → +11.73305 |
| Last blend offset | −3.79704 → −4.54478 | −4.32701 → −4.77608 | −3.80877 → −4.58823 | −4.31475 → −4.76584 |
| Seated 0° | −4.15455 → −4.99936 | −4.67725 → −5.26698 | −4.17733 → −5.07853 | −4.66021 → −5.24904 |
| Seated default magnitude | −2.90689 → −4.33856 | −3.28582 → −4.49280 | −2.89259 → −3.98510 | −3.29726 → −4.42869 |
| Seated corner control | −7.28132 → −7.96703 | −7.35753 → −8.88869 | −7.45712 → −8.40887 | −7.35486 → −8.87528 |
| Authored seat distance | 3.08336 → 1.54755 | 2.62470 → 0.57831 | 2.80216 → 1.38939 | 2.68356 → 0.62660 |

The first and last blend offsets are B15218 left ticks 499 and 504; right mirrors them only as a control. Seated local centre [±73, −64, −82] mm, + for left. B15196 default right local spin +10.34799°; its negative is a mirrored control, not a left acquisition. B15196 f9d70c073 retained-spin right lift passed at 2.89257/3.29723 mm rough/film; the tiny difference here uses the authored centre and rounded recorded angle. B15180 a7ab01331 static failures and B15218 dd98e221fd1767cc44486dc656c0b96174cbe883 right miss (98.343 mm push) and left pre-grasp push (31.317 mm) remain. No right live flat holding measurement exists here.

## Tradeoffs

- At first held offset the hand is not yet seated. Left film thumb pad gap 15.05560 → 12.49099 mm, index 12.87598 → 15.07136, middle 8.96343 → 11.73608. A smaller authored-seat error does not close that gap. B15218 first measured actual crossing at tick 502, not on acquiring ownership.
- Left film seated 0°: index −4.67725 → −2.87505, middle −4.63958 → −3.06488, ring −4.61509 → −2.71223; thumb root −4.20672 → −5.26698, thumb pad +0.18226 → −2.25968. The palm stays +2.07186. No seated finger group that penetrated the bottle goes completely clear. Default little finger already floats +0.44870 to +0.57360 across rigs and does not change. Right default film thumb pad −1.90950 → −4.42869, creating a new failure.
- Corner control: point the baseline vertex nearest the axis at the diagonal of the square section, then keep that turn for the pair. Angles left rough +22.55723°, left film +28.36885°, right rough −27.28199°, right film −28.36974°. These are stress controls, not demonstrated gameplay turns or global maxima. The GLB enclosing radii 51.67467/51.42380 mm bound all spins. Largest seated baseline cylinder-bound depth across rigs 7.75062 mm; perturbed 9.24063 mm. The actual corner crossings above, not the enclosing cylinder, decide failure. Right film little finger also reaches −4.01077 at its corner.
- Static surrounding controls: minimum felt clearance 17.38280 mm. At the original bottle centre, the original glass.You disc proxy (39 mm radius, 85 mm tall) overlaps left film clay by 34.25302 mm at first offset and 35.15431 mm seated flat, unchanged by opening; right flat film is 54.41211 → 56.31849 mm clear seated. The simulated world had already moved the bottle before the left grab. These proxy numbers flag placement risk, not a claim that the moving glass remained at home. Other props, hand self-contact, nail surfaces, head, force stability and hardware were not assessed by this offline instrument.

At full opposition src/hands/skeleton.ts fixes both proximal CMC angles independently of curl. Opening only the three fingers leaves the opposing thumb root unresolved. Reducing opposition along with curl here worsens the root, even with a smaller seat error. This one direction does not establish impossibility for every rig pose. No safe narrow correction established; do not shift the bottle, rotate it to hide the issue, or alter successful default grips. A separate approach and proximal-thumb solution would need its own approval and verification.
