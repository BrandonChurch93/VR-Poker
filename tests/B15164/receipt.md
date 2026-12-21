# B15164 / B15171 · Hands at L, Dec 20 MT

Clean 77744960e84f712b58a7f8d3af8bb9789b1d02b8 (tree f68a03791206c5a835b3e041dae07288944e29f9). One new job 72874, 13 GiB free, estimate/cap 50/100 s, Vitest 4.1.12, 7.41 s, exit 0. No render, play route, asset or executable change.

    node_modules/.bin/vitest run --project unit tests/hands.single-card.test.ts tests/hands.cigar.test.ts tests/hands.read-cards.test.ts -t 'both hands, both tiers' --maxWorkers=1 --reporter=verbose --no-color

3/3 selected passed, one scripted read-cards case purposely excluded. Four grips × two hands × two tiers: no clay points between faces or inside the cigar box, no through groups, original seat assertions green. These are static poses, not use trajectories. For example right film single thumb/index/middle 0.27/0.32/0.29 mm clear; right film cigar 0.62/2.60/1.66 mm. Inputs: public/models/hands/{left,right}-hand.{rough,film}.glb via pipeline/look/bench/hands_tools/{card_fit,hold_fit}.ts and src/hands/{grips,clay-pose}.ts.

## What already has proof

parts/PARTS.json: all 27 hands rows built, including 17 core and two generic, not 19 core. kit/03-METHOD.md:113–126, config/showcase.json, tools/lib/gate3.mjs:619–628,674 onward: Phase 4 first 14, Phase 6 last three, Phase 7 union. No core without an executable numerical grip check. Distinguish that from a direct deformed hand mesh test.

Historical green, not re-run on L: c09e0b557:deliver/looks/B15117/{README.md,hands.json,g.log,p.log,s.log,o.log} on d2728a313. Line 6 of each log is the full command. G = npm run hands -- --out ../j117raw/hands.json, 17/17, same record blob 0b7ebe62aeda1fc7f3c5395a39c3a4eda84bdea7 as B15030 afb370bc2 and B15055 19591046a. P/S/O = 124/44/64 stock tests respectively. L keeps grip code, models, gate-hands.ts, grip-routes.ts, config and these test definitions; headset/capture, help and hidden cash code changed. Not fresh whole-build proof.

G checks 4 mm skin, 8 mm thumb, 0.12 s blend (7 ticks), 2 mm return, hand/head separation and felt. Maxima 3.89/7.333 mm, 7 ticks, 0 mm return. Fifteen right bench take/look/wait/put/rest cases seed 11 plus dealt fan and mouse chain. The extra 30 settling ticks are not individually checked. P adds both sides in hands.b12367-grips (56 controller rows, four fan/chain records). S is hands.b12367-shop. O includes both generic outlines. Below, test stems mean tests/hands.STEM.test.ts via node_modules/.bin/vitest run --project unit. “Clay” means explicit held-pose hand mesh assertions found, not just prop geometry or skeleton. Entries without a receipt letter identify source, not a new pass.

| Phase | Core | Additional evidence and limit |
|---|---|---|
| 4 | card fan | P fan-hold: clay 1–5, both sides/tiers; G real fan |
| 4 | single card | B15164 single-card: clay; not plucking |
| 4 | banded stack | O flat-core: independent finger chains vs stack; not mesh |
| 4 | roll | P wrap: finger depth/seat, not breaking money |
| 4 | whiskey glass, whiskey bottle, beer bottle | P wrap + S: contact proxy, not liquid use |
| 4 | bottle opener, lighter | P padgrips: both prop tiers bounded, skeleton fingers; lighter also S |
| 4 | peanut, dice | P padgrips: nut / single die proxies; S dice first item, peanuts is a bowl. B15011 6eb2b5b25 separately addresses companion die |
| 4 | car keys | P keys-grip five part boxes fitted to both tiers; O keys-carry; S seat |
| 4 | lamp chain | lamp-chain:95 clay; G/P pulls, not evidence that this static case ran in P |
| 4 | ranking card | B15164 read-cards clay; O readcard-way; not resolving overlapping acquisition |
| 6 | house card | B15164 read-cards clay; not a menu purchase |
| 6 | cigar | B15164 cigar clay vs box; P padgrips |
| 6 | cigar cutter | P padgrips: plate proxy; 3.89 mm both controller rows, 143 held / 137 full each |

Six core clay checks found. The other eleven have numerical evidence, not equivalent deformed-hand assertions found in the inspected tests. Generic pinch-outline covers ten kinds and fist-outline eleven, both by independent outlines. The latter explicitly does not prove firm grasp of oversized boxes. P grips uses generic names for stack/dice/roll/glass; not a new inventory. Neither generic class is an unbuilt core.

S: 18 purchased primary kinds × two sides plus four seat items × two. BOUGHT in src/scenes/table/kinds.ts and hands.b12367-shop:147–149 select first matching purchase. Five core above; pinch covers authored bowl rim (bowl-rim:108 has separate clay check), darts, quarters, flare and bottle rocket; fist covers ball, camera, boombox, hairspray, firecrackers, extinguisher, clippers and tonic. No missing primary category. Not separate proof of second die, other darts, loose nut/quarter/firecracker, cap, print, activation, or obstacle clearance.

## Remaining work

First investigate cutter contact: 0.11 mm nominal margin. Compare original left/right deformed skin to the 60 × 6 × 30 mm plate and actual table.thing.cigar-cutter in both tiers. No gameplay defect established. B15099 1fb65b180 checks safe negatives; sound.cigarhands and hands.mouse-cigar provide positive use routes, not mesh assertions. Do not conflate them.

No phase closure follows: kit/04-LOOK.md:49–51,85 needs judged overlap, movement and finish. Phase 4 also needs parts, comparisons and loose things; Phase 6 purchase/use, reactions, comeback and judged views; Phase 7 all moves across scripted/mouse/emulated tracked inputs, whole night, checks, freeze and signed-out deployment (kit/08-BUILD-ORDER.md:101,121,131). These remain outside this evidence, not inferred failures.
