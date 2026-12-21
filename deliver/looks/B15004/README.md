# Local guest · seed 2

Tested commit f61b14f98e931ae7ce7a3dabcb382cad50e67450, tree e38c737f6088b6706aa1483d73efe4b5dab0c2c3. A separate worktree holds these records. No deployment, headset, sound judgement or live-address claim.

The first sparse checkout omitted five JSON dependencies used at seven import sites (play.log, exit 1). Included the original body.json for Sal, Vince and Donnie, sal/sal.json and heads/vince/presets.json from pipeline. No source changes. Second npm run build:play exited 0 (play2.log and dist.stamp.json). Stock tools/lib/frozen.mjs serveDirs served out/work/play/site on loopback; siteHash is in opening.log. The original tools/visitor.mjs command in that log uses pointer input and mouse-hand keys, no --moves override.

## Opening

Measured Dec 20 at 5:25 PM MT. The loading screen showed Sit down; the visitor clicked and sat in the same page. Live night 1 at tick 12 in state.before.json: four seats at $200, $0 in the pot. This opening alone does not certify a hand.

The JPEGs are direct full-frame 1280×720 encodes of the visitor PNGs (ImageMagick quality 89); no crop, labels added to pixels or retouching.

- first.jpg · Sit down while loading · f8b349cc91e1d3bdd6a2bc4c4c789995c4606c60126f03374c0325839a8fd948
- seated.jpg · Three opponents greet the seated guest · 58c5a64d519f41a35d9a94016333f99543683e9a8e26e15a9810fe4a6049f47e

## Draw and call

The visitor reported an ante at 3927, a check at 5005, keeping all five at 5940 and another check at 7018. It reported carrying four stacks past the line at 8364 (stack.You.12, .13, .10, .11). These are the CLI's observation ticks, not timestamps assigned to the screenshots. The p numbers are the original visitor PNG indices.

- ante.jpg · p00009 · Reaching across the line with the ante · 83856d3322d02cf0c24286ba743602cff8290eeb9f017eec08f348dd70e6cb8d
- draw.jpg · p00017 · Cards lifted at the draw prompt · 30bdc43e290d0e2ace67e51918035adc33e7395d1477e8ab4100a8580b310c3a
- fold.jpg · p00024 · Opponent says “Fold.” · 929d9ff80f32f84a9d4bb35c979c5bb25560a77388103ac1405c92fa7e4db460
- call.jpg · p00025 · Reaching with cash under “Forty to you.” · 88947a217e356074b96248624af10b527a9f860d78e20c05b6c8889e4ce7979c

## Result

PASS locally. Job 46642 ran once, 5:25:27–5:46:49 PM MT, exit 0. The visitor called two more stacks at 9178 (.8 and .9), turned the cards face up at 9711 and saw Vince win 22 stacks ($220) with an eight-high straight. Sal showed two pair, jacks and sevens; You showed king high. Donnie folded.

At 11121 hand 2 was in the ante stage with Donnie pending; no new ante had been paid. Donnie $190 + You $130 + Vince $350 + Sal $130 + pot $0 = $800, unchanged from opening. Your $70 spent = $10 ante + $40 call + $20 call. Vince netted $150. Watch help opened at 11303. At 12065 the night ended, the guest was unseated and Sit down returned.

The visitor reported no page errors, no error-console entries, no direct move keys and no missing local files. All three men built without fallback, but the page reports 23 stand-ins. This is not art acceptance. Game ticks were stepped, not a frame-rate measurement. See visit.log, visitor.json and both raw state files.

- show.jpg · p00046 · Turning the guest’s cards face up · 6b01657c7b54d5867955cf21f723ddb9e4ae6b14028286b3f48399a24b6f782f
- straight.jpg · p00049 · “Straight.” at showdown · e135d6f19e77f0a663ba8199efea1cdb3e20d9315d8e4d1ec674fff837ee8284
- winner.jpg · p00051 · “Vince takes it.” · 03576381b9b731ab595318f1b5e399bed80b9067d3b523614d0b45644ac1370b
- payout.jpg · p00058 · Hands gathering the pot · 694049674b3c7982142ced3190b66234d1cf86bc9808f9e3c0260547e06cb0d4
- next-ante.jpg · end.png · Hand 2 at the empty pot · 3a1b859272d2cede4768008b7a4e5090a02805a7dfa26190598af0409c7b9ac8
- watch.jpg · help.png · Wrist guide on the next hand · 2140d0ba228c9896a3996abb09202d2bcfcf21faff0b40797cf715481b6720ea

The last four sampled frames are included separately: p00069 and p00070 show farewells; p00071 and p00072 show Sit down again and are identical in the raw capture. SHA256SUMS covers all delivered frames and logs. The 73 PNGs and diagnostic clip are scratch outputs, not a continuous recording.
