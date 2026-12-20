# B14910 · Existing controls on experimental B14903

Do not treat this candidate as desktop-compatible. On clean agent/directed-spray-b14903 at 189bc136714430b77af6d3f33407a4dd0d95c42a (tree 1ef5ab1a1ddbc51d238cce069adb48c707187dc6), 121 of 140 selected prior unit rows passed. All 19 failures are below. Eight are real input-path misses and eleven use constructed poses. The two room shader rows and default build passed separately. This is a single-candidate survey, not a paired baseline rerun. Branch agent/control-b14910 adds this receipt only.

## What players lose

- Three mouse routes (tests/hands.mouse-flame.test.ts:296). Lit, both hands holding, target Donnie/Sal/Vince respectively: minimum object-center gap during T 120/117/107 mm, minimum wrist spacing 220/208/230 mm, maximum shoulder distance 560 mm each. Each raised wet spray on the intended man, not generic fire or soot. Four other mouse rows passed. src/hands/sources/mouse.ts:2047–2070 selects a center offset subject to arm reach and wrist separation. It does not solve the rendered flame intersection or short ball reach. This is an actual desktop accessibility loss even if the old targets were too far.
- Three led lit aims (shop.hands-combinations.test.ts:440): Sal/Donnie/Vince, nearest centers 85/133/135 mm; wet only at 1384/1388/1384, soot null. All three cold arms and six standalone lighter arms passed. The logged END can-to-head 3D distances 886/704/1085 mm follow a 300-tick motion, not the trigger. The three mouse and three led misses have **no trigger flame-to-head XZ or height readings**. Neither their spacing nor the end distance establishes whether a head met B14913's necessary horizontal bounds (736.29/691.79/683.71 mm in this order). Do not claim a reachable or unreachable target from these rows.
- One led plain hold (shop.by-hands.test.ts:1902): lit true, can held 300/300, only lighter.flick in the reported events. It led the object center 50 mm above the other center and never asserted nozzle alignment.
- One B14108 served flowing hold (flowing-mist/led.test.ts:72): spray at 1340, loop since 1352, first center crossing at 1412, minimum 136.458 mm; still flowing, no conversion or Donnie fire. A missed conversion is not a duplicate ignition.

## Constructed positives that conflict with the geometry

- Nine flowing-mist/crossing.test.ts failures, ten passes. Both hands at 2, 12 and 18 ticks (:85, six rows) wet Sal instead of generic + Sal fire. Starting inside (:115) stayed plain. Both tracking tests passed the loss protections then failed the expected later ignition on recrossing (:144) or reopening (:170).
- Two shop.flame-spare.test.ts failures (:145 and :156): named owner and anonymous held source at NEAR both yielded plain spray. Three release/spare negatives passed.
- In both files the two objects have equal Z and identity rotations (crossing:26–51 and table/things.ts:1628–1636; flame-spare:100–131). From src/scenes/table/kinds.ts:82 and src/shop/things.ts:184–210 the nozzle is 55 × 0.756 / 2 = 20.79 mm forward along +Z. The wick and every solid flame center stay at zero local Z. This is negative depth, not a valid forward intersection. Do not weaken contact to satisfy these positives.

## Controls and limits

- Geometry shard: 65 passed, 13 failed. Apart from the failures and passing siblings above: shop.stream 11, held-spray 11, twin-spray/contact 8, lighter-wick 4, marks 5, markhold 4, temper 5 and keys-deal 3 all passed.
- Focused shard: 25 passed, 6 failed, 202 name-filtered out (not counted). Beyond those above: six mouse eject, two mechanical tape door, four drawing and one scripted Donnie fire event tick control passed. The scripted event tests delivery, not physical contact.
- Offer shard: 31 passed (27 XR lighter release, 3 lighter shut, 1 seed-1 paid shop-last-chance/offer). Offer 4888, tank/Sal 4890, camera/Vince 4892, accepted stake 4911, three matches, keys lost 9702, end 10991, zero balance, owner Sal. Paid uses were semantic; the player chose y/d/s. All 11 reply rows started, not immediately: tank and camera at 5482 and 5649, both after staking. This is not the excluded G3.m17 Play case. No retry of the reserve, fuse, queue, or other closed cases.
- Separate earlier B14903 proof on the same SHA, NOT rerun or counted: scripted controllers after one semantic purchase, Sal 406.51 mm from the wick in 3D, core/lobe clearance −209.16 mm against his inscribed head, one generic then one targeted event, one temper step, only the purchase debit. Matching B14897 rear and distant approach cost no fine. That proof neither establishes desktop ergonomics nor supplies the missing stock distances.
- Risks, not additional findings: ordinary wet contact still adds temper for Sal/Vince but not Donnie (script/shop_events.json:307–353); losing fire can change speech, marks, escalation and payment. Center-distance assistance alone cannot guarantee simultaneous alignment, visible contact and legal wrist spacing. The contact rule samples solid particle half-widths against ignition-time head ellipsoids at integer ticks, not final pixels or the later moving mesh. It may differ at silhouettes and during a lean. Only the latest hand ball is saved; collisions between rapid separate shots, old seeks and the legacy sound-row fallback need independent review. No hardware or headset claim.

## Reproduction and hashes

Dec 20 2026, one invocation per row, 8.2–8.6 GiB free at job starts. External approved copy only, 15 manifest matches and 14 configured names. Unit prefix: node_modules/.bin/vitest run --project unit --maxWorkers=1 --reporter=verbose. The exact suffixes were:

~~~text
geometry: tests/flowing-mist/ tests/hands.mouse-flame.test.ts tests/twin-spray/ tests/shop.held-spray.test.ts tests/shop.stream.test.ts tests/shop.lighter-wick.test.ts tests/shop.marks.test.ts tests/shop.markhold.test.ts tests/shop.temper.test.ts tests/shop.keys-deal.test.ts
focused: tests/shop.hands-combinations.test.ts tests/shop.by-hands.test.ts tests/shop.flame-spare.test.ts tests/shop.uses.test.ts tests/shop.usetick.test.ts tests/hands.mouse-boombox-eject.test.ts tests/shop.tapedoor.test.ts -t '4\. the hairspray sprayed|3\. the lit lighter|hairspray: the left hand takes|the hairspray is in the flame|spare on that same step|a flame on the felt|the lighter still names|the ball of fire:|the lighter: no flame|the hairspray: a burst|a stream of spray shows|use\.hairspray\.fire\.donnie: every|F brings the cassette|fingertip comes onto Eject once|eject opens the door once|an eject with no tape playing'
offer: tests/shop-last-chance/offer.test.ts tests/shop.lightershut.test.ts tests/shop.xr-lighter-release.test.ts
~~~

npm run build: 26.0 s, clean stamp, 3917 files, 285.48/400 MB, largest 9.99/10 MB, startup 6.83/25 MB. Warnings on inlineDynamicImports deprecation and large chunks. node_modules/.bin/vitest run --project browser --maxWorkers=1 --reporter=verbose tests/room.shaders.test.ts: rough 142 compiled / 71 linked, film 216/108, no GL, compile or console shader errors; one developed print each.

SHA-256 of the external out/B14910 combined stdout/stderr logs (unmodified, including terminal formatting). Only this plain receipt is committed.

~~~text
974f6004683f22752ba8a01d4948b3d56ddd0346ef3381c80b7461eb635a36a0  build.log
ad6d8a27c18b10fa7e8b58f71026037f76005be206470c28a0a9e7352e495216  focused.log
d5254eb4ed28e33139ca02ddbd8751b8fbf507c2e4bc36dce5d7420c4082fe39  geometry.log
9382c294e4679165a61995e0e21bad233d979ac9e5f676d32de9107ab92ee015  offer.log
99a4b2fd33b962701dad988bf59fdac3de8349ca03f4b22e08fcff4ea4711444  shader.log
~~~
