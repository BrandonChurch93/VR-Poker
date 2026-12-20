# B14894 · Held delivery, TABLE only

The held stream has a physical recipient now. **SHOP on this branch still uses the old proximity trigger.** No assertion, replay, timing, shader source, hand input source, dialogue, or published build was changed. This is not an integrated gameplay pass.

## Exact scope

- Base adaafe086ec83c30106bc2bd70d88ce3fe885ba3. Product-only picks 5e4f35fc8df6a6d91b3171079c5a0dc5715c05e6, then 8e4e2d9bcb6f4efe5ce1b3684a4b52188eb73cf8 for finite volume and vertical inversion. First tests 6d26458fc9ef50191605b4b3f76c176c5ce1f8f6, then overhead controls in final candidate below.
- Clean candidate 0b4f00a1a4acafab04543b70fb21968505547b07, tree 3155a07a056c048eb2aebb8f87f9ffe2de40dfa8 before and after checks, agent/held-delivery-b14894. Separate clean diagnostic 9c893b393df362fcb9793b452910fe39b17ed726 differs only by tests/held-delivery-b14894/path.test.ts.
- Copy-only reference verification: 15/15 hashes, 14/14 configuration keys. Manifest SHA-256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83. At least 5 GiB checked before jobs.
- trials.json SHA-256 ab1ace6777a5842e2e5c1f9094a139c8874b34c1ee0ac04905fbe6ed6c99f2d4. Game-only extracts, no local paths. geometry/paid: original gestures with an observer on base, not clean proof; missing delivery fields mean unimplemented, not explicit miss. unit1: first working tests. baseline1/tracked1/type1: clean first test commit. suite2/type2/shader2: clean final candidate. path: diagnostic. Tick arrays describe the full samples of held flow, not a re-simulation.

## What each gesture actually did

An original E+T mouse case first counts as a physical contact only when the stream from the lowest rim intersects the turned head. In the following rows, reach is the horizontal flight of the first contacting stream, not the distance to the bottle center. Angular speed is measured from consecutive bottle quaternions; it is not an extra launch kick.

| Right hand mouse | Contact / flow ticks | First tick | Reach mm | rad/s |
|---|---:|---:|---:|---:|
| Beer Donnie | 64 / 70 | 1398 | 20.44 | 1.295 |
| Beer Vince | 50 / 70 | 1412 | 137.78 | 1.562 |
| Whiskey Donnie | 21 / 73 | 1443 | 73.14 | 1.571 |
| Seated, no E, Donnie | 0 / 70 | none | felt | — |
| Beer Sal | 23 / 70 | 1426 | 219.17 | 1.571 |

Sal at 1426: axis [−.07485,.67966,−.72970], horizontal alignment cosine .99889. Rim [.07500,1.22080,−.25659] → [.05264,1.12376,−.47461], local head [−.06136,.03592,.16675], normalized ellipsoid radius .99994. The old check allows an event only within .4 m of bottle center, but the minimum center distance was .479 m. The rim and short jet reach past the center. No range tuning to hide this disagreement. Donnie beer and whiskey also include 56 and 4 contacts respectively with the rim already inside the head envelope: there is no exposed stream length on those ticks. No pixel or art judgment.

Original pour-episodes is a scripted left wrist, not a mouse. At 1160 the 120° single-tick turn (125.664 rad/s) points away from Vince: axis [.98625,.04296,−.15961], horizontal alignment −.95671. Rim [−.45204,1.31429,.08210] → felt at .74. No contacts on 110 sustained ticks or either 24-tick pair. All seven B14881 stock/paid grip trials likewise direct away; the old SHOP positives do not establish contact.

The separate tracked test buys a glass and antes with the existing finger script. From before the pickup it feeds trackedHands numerical 25-joint frames, not headset recordings. Same left grip bought.1 at 2295, glass.You separate. Hold the glass center 250 mm out toward the eyes horizontally and 90 mm above head center. Turn 120° over 12 ticks about world up crossed with the inward horizontal direction, keeping the center in place, then back. Toward: Vince on every outflow tick 2442–2454 (spill 2442–2446, then drainage); away: floor on all 13. The B14886 rail guard uses the measured pose and enclosing sphere, not a rerun of the visitor.

## Checks

Clean candidate: npm run typecheck exit 0, focused suite 62/62 across 12 files (172.14 s), tests/room.shaders.test.ts 2/2 (252.37 s). Rough 142/71 and film 216/108 compiled/linked, zero shader, console shader or WebGL errors, six print slots and developed photo in each. Diagnostic 9/9 (27.94 s). Focused assertions include actual mesh ring center, volumes and expiry. Path measurements read draw metadata at tick+1; original inputs and expectations are untouched.

```sh
B14894_TRACE=1 npx vitest run tests/held-delivery-b14894/ tests/table.pour.test.ts tests/table.pourdraw.test.ts tests/table.shortpour.test.ts tests/table.drinks.test.ts tests/sound.pourmiss.test.ts tests/shop.wetglass.test.ts tests/table.mousepour.test.ts tests/table.mousepourback.test.ts tests/controller-pour/served.test.ts --maxWorkers=1
npx vitest run tests/room.shaders.test.ts --maxWorkers=1
# Diagnostic branch only:
npx vitest run tests/held-delivery-b14894/path.test.ts --maxWorkers=1
```
