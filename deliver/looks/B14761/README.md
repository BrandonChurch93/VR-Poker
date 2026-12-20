# B14761 · Floor ten: contact, sight and timing

MEASURED on clean roots. Both stock-input throws lose the gaze check on B14757. Donnie also misses the ten entirely. Vince meets it at the very end, not at pickup. The visible table row now follows the physical stack; it does not prove the fingers follow. No product/test changes, stock deadline invocation, test waiver, visual pass or screenshot claim.

## Receipt

| Root | Commit | Tree |
|---|---|---|
| base | ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9 | 3377cd4c49e795b93a236ad86bf1ef1b8530640d |
| check (B14757) | 89fd02bb8188027a36b78f6c3de1671979faebee | 66f538769584bf6612109c292039eac122cff837 |

The input hand is the player's. Both returning men use R. These results agree on rough, film and the additional rough registered-reach control. World ticks below are after engine.step(1); the input tick processed by the table is one less.

| Measure | Left → Vince | Right → Donnie |
|---|---:|---:|
| Player releases; came_back on correct man; lands | 1152; 1186; 1262 | 1207; 1243; 1323 |
| where=man (inclusive); first air | 1186–1232; 1233 | 1243–1283; 1284 |
| pathT0 (table input tick) | 1231 | 1282 |
| Handback poses, both roots | 1188–1259 (72) | 1244–1279 (36) |
| First qualifying look, base → check | 1200 → none | 1252 → none |
| Closest check look while targeting id, mm | 751.737 at 1211 | 805.512 at 1267 |
| Minimum index_3_R to ten center, base → check, mm | 3.000 → 3.000 | 3.000 → 144.582 |
| Check pad below 15 mm, inclusive | 1230–1232 | never |
| Check pad distance at last held pose, mm | 3.000 | 144.679 |
| Peak R wrist step, mm, player release through landing +80 | 40.123 at 1256 | 50.216 at 1276 |
| Base → check visible table rows during man state | 0/47 → 47/47 | 0/41 → 41/41 |
| Check hand skin intersects physical box, inclusive | 1227–1232 | never |

The other post-duration observations in tests/men.handback.test.ts:133–142: both schedules match the no-throw control; moves > 0; the 60 mm wrist limit is met; replay trace and random hashes match within each root. No interruption while reaching; handback clears. The look criterion requires pose handback, lookAt equal to the ten id and lookPoint within 10 mm of physical center; firstLook is -1 for both candidate throws. The minimum pad criterion is strictly below 15 mm while where=man. Neither is a duration measurement. Do not count these observations as a passing suite.

## Where contact is lost

- The base immediately places the stack at the hold point and omits it from drawing while where=man. Donnie's base pad is within 15 mm on 1260–1263 only; even on base it is already 144.679 mm away at 1283. In check the ten actually travels from the floor over the wait (src/scenes/table/queries.ts:1404–1426; cards.ts:256–259; stack-lift.ts). The visible row in draw.ts:2180–2185 exactly matches physical center each held tick. Neither rig has a second stack row or visible mesh named for cash (see meshes inventories). Both roots show one table row at first air. No player holds it during the lift.
- The right target is correct. At 1260 Donnie's pad reaches (0.497, 0.943, 0) m, 3 mm above eventual center, but the ten is at (1.253, 0.695, 0.816) m, about 1.14 m away. His scheduled turn is due 1280, before idle business 1298. src/scenes/sal/puppet/handback.ts:85–93 takes the earliest due tick, reducing share from 1 to 0.833, 0.611, 0.389, 0.167 at 1264/68/72/76 and clearing it at 1280. He is still idle then: this is advance withdrawal, not an active knock overriding a properly timed contact. Knock and first air occur at 1284. At 1283 the ten is (0.497, 0.940, 0), pad (0.53705, 0.80177, -0.01488), wrist (0.59518, 0.81560, -0.14824). His nearest sampled hand vertex over the entire lift is still 96.737 mm from the box on film, 97.183 mm rough.
- Vince's next known action is 1340. His share stays 1 from 1216 through 1232. At 1232 the ten is (-0.499, 0.940, 0), pad (-0.499, 0.943, 0), wrist (-0.65768, 0.98267, 0.06347). Intersection is contact/penetration, not proof of a closed opposing pinch or a supported lift. Check index-tip skin vertices enter the box only at 1229–1232. Both stacks travel most or all of the ascent without the returning hand touching them.
- The gaze in handback.ts:97–99 interpolates toward fixed h.at and then the player rather than the moving object's p. The id gives way to You at 1212/1268, long before arrival. The firstLook failure measures the scripted look point, not the direction of rendered pupils.

Suggested repair sites, not changes made: track physical p for a floor stack while looking at it. Coordinate handback.ts gesture weight and approach direction with the last held pose; preserve the turn guard, including the next action's entry step. Simply holding the old full pose until 1283 would leave about 189 mm to the first knock wrist, well over 60 mm. Consider an underside approach and a continuous transition, not a snap or a suppressed action. If no bounded pose fits, agree a reachable launch point between table path and puppet. Do not simply accelerate the path: the 40-step right lift already has 39 center steps over 51 mm (maximum 51.444 mm vs HOME_WAY.stepM 50 mm; left maximum 47.361 mm). This is a cash movement observation, not the wrist metric or a new stock-test result.

## Reproduce

Use two separate clean checkouts of the commits above. The candidate was verified from the supplied bundle (SHA256 fdf67201388766b5bcdb219a5df29d5a8a0add6e562c4d303bd8989506898ea5; ref refs/heads/lead/b14757-proof), not from an assumed remote tip. No bundle included. Keep this probe and result files outside both checkouts. Use the approved reference copy only (15 manifest checks, including 14 named pictures); V1, T, H4, H5 were consulted from the verified copies. No approved picture is needed by the program.

Node 20.20.2, npm 10.8.2. Include root files, src, tests, config, script, sound, tools, scripts, kit, audio/FORMAT.json, public/{assets/men,models/table,faces,audio/manifest.json}, pipeline/blender/{sal/sal.json,*/body.json}, pipeline/heads/vince/presets.json. Exclude original references, audio sources, intermediates, deliver and out. From each root with VRPOKER_REFERENCE_COPY exported as the absolute verified copy path, set PROBE to an external copy of probe.mts, OUT to an existing external directory, LABEL to base or check:

~~~sh
npm ci --ignore-scripts --no-audit --no-fund
git status --porcelain
df -h .
node_modules/.bin/tsx "$PROBE" rough "$OUT/$LABEL-rough.json"
df -h .
node_modules/.bin/tsx "$PROBE" film "$OUT/$LABEL-film.json"
df -h .
node_modules/.bin/tsx "$PROBE" rough "$OUT/$LABEL-registered.json" registered
git status --porcelain
~~~

Budget log: setup 8 min, investigation 15 min, report 5 min estimated before start. Two candidate import-only stops (missing sparse audio/FORMAT.json then pipeline JSON) before the first successful run. Initial rough estimates 65 s check/35 s base, film 60 s each, registered 55 s each, caps twice estimates. At least 9 GiB free at runs. No deadline test invoked.

Protocol: read the list (635/657, 597 word rows kept), night.later seed 1987 autoplay, 1700 ticks, take highest sleeping stack after the five cards settle, toss toward (±1.4,1.1), rest. The rig uses seatThree(tier,false) as in the test, or true in the registered control. The table uses the shipped GLBs via a Node disk loader and actual system.draw instance rows. Each raw file contains summaries, replay checks, visible mesh names and ticks from floor through landing. Positions in meters, distances suffixed Mm in millimeters; gaps are minimum distances in mm from each bone's dominant-weight skin vertices to the oriented 134 × 6 × 63 mm physical box, inside counts vertices in that box. Film and registered records additionally count intersecting skinned hand triangles, including faces adjacent to selected vertices, and record action/clock fields. The included probe emits these extra fields on rough too; initial stock rough records predate that addition. No browser pixels or occlusion measured.
