# B15184 · Beer-only wrap correction, December 20 MT

Pass on candidate 78b2c2318836505ce9ea617278c4a2257b26ae4f plus the single product commit c47daf6f84cdd2749173932688e7661f2102acd8 (measured tree 90f5e2a3c4586944fb1d20a907187ff72f1a76e0 including test and baseline record). Product diff: src/hands/grips.ts only. The beer solver begins at 70 mm along the fingers instead of selecting 66 mm. Its original closure and seat solver fits all fingers anew. No other kind changes search range. No art, timing, contact thresholds, grip trigger, case, input or payment changes.

Zero previous dedicated deformed beer thumb-root corrections identified in the inspected history; one product attempt here. B14839 was initial spawn, B14849 placement, B14850 mouse play, B14942 and B15067 paid beer use. B15180 was a separate canonical measurement, not a fix. No tuning pass or exhausted play replay.

## Live comparison

Same beer.test.ts blob 073c7f038f72f861e573cc64f090e403356d4288, same command as before.md. Before 60040 exit 1; after 12576 exit 0, 6.43 s, 35/70 s estimate/cap each. All jobs here had 13 GiB free before launch. Same stock decrement, onset, wrist reach, clearance, lift and six blending ticks. One sealed bottle, left-hand wrap, no activation, no change to pending ante.

| Live tier | Proxy before → after mm | Actual before → after mm | Seat before → after mm | After nearest thumb pad / index mm |
|---|---:|---:|---:|---:|
| Rough | 5.71774 → 1.82559 | 5.24090 → 1.34668 | 3.54926 → 2.49424 | 1.58886 / 0.53585 |
| Film | 5.77456 → 1.84458 | 5.61761 → 1.77311 | 2.83344 → 2.31708 | 1.37441 / 0.41477 |

The thumb root remains in contact, not a separated bottle. Pad gaps increased and index gaps decreased. These vertex distances are not continuous surface gaps or proof of grip forces. Checked against the original 4 mm depth, 8 mm thumb seat, 0.12 s blend and 2 mm return limits where applicable. Skeleton depth measured each held tick; deformed clay measured at the constant seated relative pose, not while closing. Actual axial spin differs from the canonical pose.

```text
LIVE {"target":[-0.73,0.75,0.811],"first":748,"full":63,"heldTicks":69,"lift":0.2168833,"reach":0.44070965498840614,"clearance":0.14133087697423471,"under":0,"axisError":8.612554917182301e-8,"centerError":4.385584723934768e-8,"matchError":1.988208040134332e-16,"shapeError":5.551115123125783e-17,"movingDepth":0,"pose":{"local":{"p":[0.04799999335676444,-0.047999968006980163,-0.07000002925148585],"q":[-0.4567259,-0.4567259,-0.5398161,0.5398161]},"curl":[0.40375,0.418,0.44175,0.399,0.33725],"pinch":0,"around":1,"seat":[0.007084258604414376,-0.07140574551136315,-0.05123377829563703]},"stock":1,"tick":816}
CONTACT {"tier":"rough","vertices":6649,"faces":364,"irregular":0,"deepest":"thumb root","vertex":4234,"proxy":1.82559,"mesh":1.34668,"seat":2.49424,"thumb":1.58886,"index":0.53585}
CONTACT {"tier":"film","vertices":70694,"faces":624,"irregular":0,"deepest":"thumb root","vertex":49322,"proxy":1.84458,"mesh":1.77311,"seat":2.31708,"thumb":1.37441,"index":0.41477}
```

## Four isolated canonical cells

Job 37782, 20/40 s, 3.85 s, 4 pass, 36 excluded. agent/beer-static-b15184 f28924669ffbc6480ab59b4cb31b2d02c94baa6d = product tree with B15183 instrument blob 650f5642bb04d89d1a735768dd5b2112e42f4498 overlaid. Zero collapsed beer faces; B15183's correction did not apply to beer. Before values from a7ab01331:tests/B15180/receipt.md on L. Only src differences since L are copy.ts and this beer change.

    node_modules/.bin/vitest run --project unit tests/B15180/holds.test.ts -t 'beer_bottle' --maxWorkers=1 --reporter=verbose --no-color

| Side / tier | Actual before → after mm | After proxy / seat mm | Nearest pad / index mm | Interior mesh vertices |
|---|---|---|---|---:|
| Left rough | 5.51284 → 1.59034 | 1.82561 / 2.49424 | 1.58452 / 0.53573 | 23 |
| Right rough | 5.56528 → 1.64663 | 1.82313 / 2.65120 | 1.51562 / 0.67823 | 14 |
| Left film | 5.62134 → 1.64018 | 1.84460 / 2.31708 | 1.32635 / 0.56788 | 338 |
| Right film | 5.61305 → 1.63189 | 1.83985 / 2.37557 | 1.39283 / 0.60121 | 308 |

## Independent release and typing

Clean 56573f53b6f7c491073f5b52c969661b2f50adbe adds release.test.ts only. Job 82611 40/80 s, 9.53 s exit 0. Scripted fingers order via the house card (night.later 2590), then right-hand take, upright lowering to the served spot, opening, withdrawal and settling. Paid open model is not the sealed GLB. This verifies return and wrist tracking, not paid model mesh overlap or a before/after paid route.

    node_modules/.bin/vitest run --project unit tests/B15184/release.test.ts --maxWorkers=1 --reporter=verbose --no-color

```text
RELEASE {"uid":"bought.1","home":[0.22,0.855,0.13],"grab":1339,"release":1473,"full":128,"held":134,"reach":0.54,"err":5.63605198544186e-8,"up":1,"lift":0.27,"under":0,"clear":0.14133087697423471,"deep":0,"rest":0,"end":0,"where":"table","asleep":true,"fill":1,"owner":null,"final":[0.22,0.855,0.13],"tick":1623}
```

Focused strict TS job 36911, 30/60 s, exit 0. Earlier CLI 36171 lacked --ignoreConfig; TS5112 stopped it before checking. No whole-suite, hardware or visual verdict.

    node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15184/{beer,release}.test.ts
