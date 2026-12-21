# House card and 18 items · working sheet 02

K 12ae87145f6eddabe405728a8561f56d80172ce5, tree 5c39898ec8db97ecf1abb2a0f23d6d1fd754d7cf. No product changes. These are rough game renders assembled for a status, not a judged capture, headset result, playthrough or gate decision.

## Files and record

- VR Poker - The Buy Menu And Its Things 02 - 1047x1280.jpg: status copy SHA256 4963f116161876b523e46dc3e571278c0675c08fae7ad5473109c01aefa8daa0.
- VR Poker - The Buy Menu And Its Things 02 - 2880x3520.jpg: native-size composition SHA256 18bf09580714c98829dc1a07a4e2bc117f32ee15fd2e9a515a3e6fbec71fad9b.
- Same frames - seat and reading lens.jpg: seat at left; reading lens at right. SHA256 9e4870748a4978316f89b43b22689cf87b9d09c4c0cc559c3c2f526331d731a8.
- frames/: eight original 2720×1530 PNGs, individual records including SHA256, take SHA256 and camera, and second job request log. No game image was repainted. tests/B15122/sheet.py places one whole frame and three native crops before JPEG encoding; only the surrounding key and labels are new. Run from root with the delivery directory as argument.

Frozen Vite + SwiftShader, seed 1987, 60Hz, 30fps. tests/B15122/shop.mjs takes an unused output path outside the repo. 79619 on 9a82c5c5ab57babee88e8255ba8474b5e080e959 ran 18:48:50–18:49:55 MT Dec 20 2026, 65s against 150/300s. All public visual asset folders present; audio sparse. 38 console errors, sampled 404s, URLs not recorded; cannot prove each cause. 12916 with held-only argument on b63caa5ee6e25b79989ee0c64a65bad2a712a3d4 and full public including audio, 18:50:20–18:51:35, 75s against 85/170s, no missing requests or errors. 73116 composition 18:51:37–39, 2s against 20/40s. More than 11 GiB free at starts.

1. things: stock show.things, shop.things f4. At tick 8 the 21 shown IDs exactly equal the 21 present bought bodies, 18 unique product IDs exactly equal config.shop.items. Three darts, two dice. The stock preset stages them; it does not buy them.
2. lying: shop.card.held f4, 18° from the seat, grid on felt. front and big: held in left hand, 26° reading lens. Script selects Bad ideas at tick 200, flare at 360, not a physical purchase. front-clear and big-clear keep category only or both selections respectively; first quiet window 597–958 in both takes, sample 656 / frame 328 as in shop_tools' wait rule. No captions switched off.
3. front and big versus front-seat and big-seat: identical take 9b700684c3115aeee8dbc65e03f39e0ca61c6f989073d4b9eaed50b5fec21e52, ticks 330 and 490, frames 165 and 245. The 26° lens relocates Sal's plate across tabs and the item's name. At 2720×1530 its near-black component (OpenCV grayscale below 35, 8-connected at x1100 y166) bounds x1054–2658 y154–546 in both. Against the same-pose printed field [745,1975) × [378,1144), its bounding rectangle shares 155,480 px; the dark component alone accounts for 109,130 and 109,564 px respectively. This excludes lettering and portrait and is not an exact card-mask fraction. In the unmodified seat view at those ticks the plate is at lower left (about y1175–1380), wholly apart from the card (about y620–905). No seat overlap in these two frames; no claim for other times, optics or devices.

## Earlier delivery evidence

K and main 9c49c5cb988958175ac0730ffab2e96e0155fa00 have no tracked deliver tree. The attachment journal is not a collection of recoverable binaries. J below denotes that main's kit/journal/PROGRESS-0001-0930.md, P its kit/PROGRESS.md. SHA256 values for files in Git below were recomputed from the named blobs.

- K out/shop/VR Poker - The Buy Menu And Its Things 01 - 2400x1792.jpg = pipeline/look/bench/shop_pass3/shop_working_sheet_pass3.jpg, blob 8f29e7a4a0fa031adb11066035df1b13fc83603b, SHA256 d61ea88f0627a8965119ad303f7cdb3513c1db82d1c11216d88e3763688f9be6. Join 37 G3, drawn/composited pass 3, not a K game capture. J1243 records Look 135.
- Earlier bench sheets shop_pass4/shop_pass4_sheet.jpg (Look 137 subject J1242) 6b15dbc4938ab06aa0d75cac1b3fe4ca2046148e, efc9db7e7681c592912e9b7d4419bd03ad6dbfe29bb56c137ef9b774d68fdd8a; shop_pass8/shop_pass8_sheet.jpg (Look 144 subject J1239) 63250adce720fdc649a588bfb62996d18094fc6d, a2d896cdd7816f7a3f7c07a7cac680c2592851fb244d78ae5fd3912152ab7ed7. Matching subject does not establish identical attachment bytes.
- Look 823 accompanied a sound trial J1018–20; exact attachment identity not verified. 1419 house card collection J744, 1496 eighteen items J701, 1719 staged Q5 J587 and 2650 earlier view J106 (reported copy prefix 7f9ce908) do not establish a K capture.
- K out/shop/VR Poker - The Buy Menu Beside Its Picture 01 - 2720x1530.png is an earlier stock still, record a63e13562 dated Dec 16, blob 14bf40147f45e7020f2d284e50659f9bef30e544 SHA256 7790ba2d23ae1fc61f20644994881b624e06de3a9bd9c9c44dde568e5387ba4b. out/shop/finish/b13/shop.things.f0004.film.png blob 41d91d47a8a6ef6d8fd532af748e0f2dd8dc12ab SHA256 cb6c4813ddec689cf636b9275a10278f888e566c4f6dbe9b75e5b8b9eb44f5ae. Neither establishes all required shots.

## Table Tests 01–45

Only 44 and 45 below were located as actual deliver movies in the inspected branches. Earlier hashes are journal statements, not rechecks. Lack of a retrievable file does not mean it was not sent.

| Test | What is evidenced | Limitation |
|---|---|---|
|01 Buying from the house card|18.7s J755, related looks 1385–87 held, choice, delivery J758|No binary/hash verified.|
|02 Foam at the table|J747, related wrist slip J756|No binary/hash; don't certify grip or reply.|
|03 Sal spots the flare|J747 and related looks J755|No binary/hash; exact reply unknown.|
|04 Sal and the hairspray|J742–746 local|No binary/hash; not specifically Vince.|
|18 Ordering from the house card|J701, 380 frames, silent 6.333s, $200 to $180, Sal serves a can|Predates physical tender; not quarters; hash not verified.|
|19 Hairspray to the next deal|J699, 1,438 frames, 23.967s, paid spray on Vince, takeover, next deal|Silent, stated SHA256 prefix 6f9d772d only.|
|36 Buying a replacement glass|J563 210 frames, 7s, stereo; original f8fd61f89e16542b336fc55a5191928d663d81dd2a8f7dec4cb49b88b7c24920|Predates returns fix; not quarters.|
|43 Sal and the extinguisher|J463 Build P excerpt 45 frames, stereo, 1.5s; stated 29d8c6b026ed14d7a66a3ac614c8ee7f664f584983f7b61c4a5bf04454973858|Full action through reply not verified.|
|44 Donnie and the clippers|P227, c8a358a3a74e5c56893629e6a3f373ea1e17e597:deliver/looks/B14925/Donnie-6746-7066-silent.mp4 blob 95579932480c05a4b62676f6cd1fed8e86a3d1a7 SHA256 cc955ed52d89dad69dee07bc33559707e8b47b18839fc9962d06f5cc4d5661ba|5.4s, 81 frames, silent cut/reaction, not spoken reply.|
|45 Hairspray at the table|P223, 57de62dd70ab47260d01d2afc0da8f72a3b2f15b:deliver/looks/B14970/ignition.mp4 blob a74978c4de849eb08074e126ef8b131bc56dd0a1 SHA256 d0353e729f2d88a068a76d5a536a192bb10a5e8c29bd0ddb0b7410e055693a48|2s silent ignition only. Replies in separate looks, not this movie.|

Other journal subjects screened, in order: 05–17 seat hand, house rules, peanut during ante, peanut in glass, dice and ante, change, Vince's pot, lean, beer, cap, trade three, fold, release fold. 20–35 cassette door, Vince roll, five cards back, seven high, recenter, open, cap raise, keys, rankings, trade one, photograph Vince, eject, peanut throw, sip, broken glass, earlier free replacement fault. 37–42 fives against nines, antes, two of spades, insurance, Sal takes pot, Sal at draw. None establishes the missing complete held order, slide and three distinct bad ideas through their replies by its logged subject.

## What remains

kit/13-SHOP.md §9 asks for the working sheet before modelling. 02 updates the material, not that chronology. kit/08-BUILD-ORDER.md Phase 6 asks for the sheet and short films: menu held, purchase slid over, three bad ideas with answers. Historical coverage exists as above. No verified current K sequence for those five in this inventory. The specific stock choices in tools/phase6takes.mjs (blob 21c1fa1bca0ad5e465f5b18d77699835fdcfc411) are menu-in-hand, quarters-bought, extinguisher-sal, hairspray-vince and flare-strike. A generator is not a movie. Do not count 45 as a reply.

tools/lib/gate3.mjs:687 checks tracked shopSheet presence. Historical tools/lib/gate-runs/68f01c26/phase6.txt passed sheet presence but not the gate. No rerun here. Buy/use, acts, recovery, grips and judged captures are distinct. kit/07-QUALITY-BAR.md:110 requires shop.card, shop.big, shop.things, shop.hair and shop.clip (tile through Sal's payment, hairspray delivery, flame and answers). This is not that judged set, not a completed shop.clip, and not a quality or approval decision.
