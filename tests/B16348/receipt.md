# B16348 — Sal's grey versus bare skin at the visible teeth

Base bd0e3a57c570cd43c85cbe808516df32c30cc2d4 (tree 84cbde26628c55fae7a947b88d7895530619db32). Red 093eda35d499b5a70ff72e93c4825b1780920739, green d1809d95c64e1a6743f77106284ad2e04f5f4414 (tree 4c31d38ab44e42ff6a4bc6565747b6d7ec5e6361). The only production file is src/shop/hears.ts, blob 03f6c6dd56bac0a07508de74c20cfda5bd596364. No changes to models, map, thresholds, audio, or earlier tests.

## What failed

The earlier reader used the centre both for contact and for paint. The clippers' rendered face is 85 mm forward in tool coordinates. The shop now keeps the same centre-based contact and movement gates but for powered pre-tonic Sal grey/skin only, a valid held transform can supply a different paint direction and side. The centre must be outside his unpadded head and the tooth midpoint must reach it. All 39 sampled points must agree on a non-crown zone and one side; otherwise the old result stands.

The tests buy directly, then construct settled local holds from the game's fistOn offset and a fixed pickup turn, move the wrist, and run shop.step with trigger input. They measure the +Z metal vertices from both built props, scaled and anchored per draw3d, and query the shipped film-derived hair map in drawn-head axes. This is a classification test, not a headset, reachable trajectory, head mesh audit, listening check or payment replay.

Both sideways passes entered the existing padded shell on tick 622 at ratio 0.99594. For all 23 contact ticks, 39 samples per tick agreed on the opposite paint from the centre. At the endpoint even the farthest sample was inside the bare ellipsoid. Film prop/right hand and rough prop/left hand gave the same results.

| Centre cell | Tooth cells | Red | Green |
|---|---|---|---|
| 7:17 bare | 7–9:18 grey | Skin; no cut | One sides event, G5.m05, mask 4, clip.cut plays and stops once |
| 7:18 grey | 7–9:17 bare | False sides cut, mask 4 and cut loop | One skin event, unchanged hair, no cut loop |

## Evidence

Three starts Dec 21 2026 UTC. Times are elapsed / estimate / hard group kill in seconds. Logs preserve recorded free bytes and copied reference checks; local checkout path normalized and trailing whitespace stripped.

- [Setup](logs/setup.log) 1.606 / 120 / 240. Exact base, tracked audio/FORMAT.json, 15 copied pins.
- [Red](logs/red.log) 14.527 / 120 / 240. Only teeth.test.ts: four inverse outcomes failed and eight straight, off and near-miss controls passed. TypeScript 0.
- [Green](logs/green.log) 83.420 / 180 / 360. Same unmodified teeth.test.ts (8666ec07ff2efa61be443c8aa1df60fa11e5156c) 12 passed. Eight further controls (089aa1127eaf5896d92ed80c7879ffd5733a16b0) passed: measured bounds on both tiers, tip short, mixed paint, embedded centre, missing pose, nonfinite rotation and nonunit rotation. TypeScript 0. Green log HEAD is the red parent; logged working hashes identify the candidate.

Stock results: shop.clipzone.test.ts (987b23e180d5d7d7421add3a4c60d3cab983ff3e) 28 passed; shop.hairmap.test.ts (6059925b4b16d70dec3f3ebf6e8732740f40905e) 18 passed; B15641/grey.test.ts (78f017a499084a083f191340bf24e3136aa887a3) two accepted-contact rows passed. Total 68 passed, none failed. Four existing skipIf rows without head assets: both top-of-grey paint levels (rough and film), film map regeneration, rough map difference count. Three B15641 rows outside selection: same-night memory restore and the rough and film original paint/tint/displacement comparisons.

Green selection with VRPOKER_REFERENCE_COPY pointing to the checked copies:

~~~sh
node_modules/.bin/vitest run --project unit tests/B16348 tests/shop.hairmap.test.ts tests/shop.clipzone.test.ts tests/B15641/grey.test.ts -t "^(?!.*(?:both orders match original grey paint|partial cut survives same-night restore))" --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/tsc --noEmit
~~~
