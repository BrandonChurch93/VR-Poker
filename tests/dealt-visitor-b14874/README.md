# B14874 · First live hand, desktop mouse

PASS for this route only. On clean c56b40687722a9e0d6282db8cf87084ebcedda4f, all five dealt cards stayed at their exact original positions through the approach, house pickup and release. A different card could still be traded after a single-card throw and free return. No rejected action, page error, HTTP error, purchase, retry or gameplay red observed. This is local desktop evidence, not deployed-site, headset, rendering quality or other-seed clearance.

## Conditions

Dec 20, 2026 MT, independent fresh signed-out Chromium context (browser revision and dist stamp in receipt.json), 1280×720, SwiftShader, standard rough Tripo assets. From sparse source with originals absent, checked 15/15 external copies against MANIFEST.sha256, 14/14 config keys, npm ci and npm run build using VRPOKER_REFERENCE_COPY. Built 3917 files, 285.47 MB, 22 s. Nonfatal Vite inlineDynamicImports deprecation and >4000 kB chunk warnings. No tracked or untracked change in git status before or after the session. All six JPEGs are unmodified page screenshots. No autoplay, take, script, memory change, timing override or simulated world input. Observations use the game's own vrPoker.step(1) and state via the shipped API. The first read was tick 5 after pressing Sit down; gameplay waits are state-dependent, not clock resets.

## Observations

Ticks below are world states AFTER a step. An input at tick N occurs before the next step. Engine event fields such as happenedTick can precede receipt by a tick or more. Screenshots are in deliver/looks/B14874.

- Start /?seed=1987. Sit down. At the ante Tab to left, take stack.You.14, carry to (-0.065,0.74,0.074), release. Ante $10 observed at 4025. First player betting prompt 4899. Image 01 at 4959: 7h,4h,2s,3h,5h (card.22,10,3,6,14). Seat $190, pot $40.
- At 4959 Tab down two ticks, up ten. Six linear pointer moves, four ticks each from (578.49145,488.51679) to house center (643.75237,618.67453), ten more ticks. Mouse down at 5005. No held item through 5020. First right house_card grip and open state 5021, left empty. Image 02 at 5107. Release there, closed and free 5123. Every tick 4959–5237 inclusive: peak XYZ displacement by slot in mm [0,0,0,0,0], all row/table, no card held. buy.card was the opening event, not an order.
- Tab to left, take central card as fan, F, Tab, release. Right takes 5h, aims at Sal, Shift+T then mouse up at 5654. Airborne 5674, image 03 at 5680, hit Sal 5703. Back in original slot 4 at (0.148,0.74015,0.418) at 5734, 60 ticks after release to air. Image 04 at 5920: four still in left, 5h on felt, player still asked to bet, $190/$40.
- Space check 5978. Draw request 6608. Right takes 3h and carries past line to (0.04,0.74,0.08). Image 05 at 6814; withdraw. One swap observed 6910. At 7723 only slot 3 changed: card.6 to card.33 (10d). The 5h remained. Lay down fan and carry two stacks across; $20 call 8477. Take fan, F three times, lay face up. Shown 9427, image 06 at 9515. Sal wins $100 at showdown 9637. At hand end 10858, $170 player, $800 total seats; next ante called 10978.

## Audit or reproduce

From repo root run `sha256sum -c tests/dealt-visitor-b14874/SHA256SUMS`, then from this directory run `node verify.mjs`. ticks.json.gz contains compact rows for player card observation: [tick,leftHold,rightHold,rightGripX,Y,Z,cardOpen,seatDollars,potDollars,cards]. Each card is [id,slot,spot,where,heldBy,x,y,z] in metres. The receipt includes exact pointer inputs, keys, wait commands, sampled checkpoints, events and image ticks. The plan field is the repository visitor's suggestion, NOT an action: at draw it suggests two cards but only one was actually dragged.

To reproduce outside this evidence tree use a fresh clean checkout of the exact source and normal built dist with verified external copies as above. Set E to this evidence directory's absolute path and OUT to a nonexistent external output directory. From the clean build directory:

    jq -c '[.commands[][1]]' "$E/receipt.json" | node "$E/visit.mjs" "$OUT"

This replays input commands and state waits, not internal game events. No replay was needed or made to produce this evidence.
