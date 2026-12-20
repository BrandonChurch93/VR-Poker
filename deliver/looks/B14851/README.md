# First cigar grip: what is being tested

Base 802f114e207b3ee382032ad9355de4de2dd112cf, test-only child 39cf6b5b6845be561803677267c27fc17d48de57 on agent/first-cigar-b14851. SHA-256 of tests/first-cigar/service.test.ts: 219ed465a98b1bc77e6cc9615099a3fcfcff337022d0e8844a71a09756754423. No edits to product, other tests, recordings, shaders, dialogue, queues, assets or pins. No local build or test (3.1 GiB free, below 5 GB guard). External approved copy: 15 manifest entries verified, all 14 distinct config/showcase.json filenames present. No original access, appearance review, render or manual signoff.

## Scope and prior attempts

Counted before implementation: tests/shop.notes/README.md:7–17 lists four historical patches: a618769cd cigar vs pat, 6bff92885 wrong-place red, 42cbe932a fast slap and grab, 238014060 drawn-socket gap mend. These are a trial with tests plus a repair, not four new attempts available here. Later related work includes dc6483f90 physical ownership, 538ede8e4 mouse reach and 5c015c1cd cheek fist. B14828 764fc40bc inventories shop reset behavior; B14800 94dc42bf8 is a closed separate timing case. No earlier dedicated left-first plus earliest fresh physical G pair identified, no closed trial reopened and zero product attempts here.

The existing tests/mouse-own-grip/close.test.ts:1–105 exercises one physical Sal grip. tests/men.salacts.test.ts:368–389 instead measures a gag-triggered answer. Neither establishes that the reachable physical contact gets that same answer. kit/13-SHOP.md:99 disallows taking the thing; script/moments.json:13155–13181 gives H1.16 once, with head pulled back and cigar in teeth.

## Frozen procedure

With verified external references and at least 5 GB free on the runner:

```sh
sha256sum tests/first-cigar/service.test.ts
timeout 300 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/first-cigar/service.test.ts
timeout 120 npm run typecheck
```

Five separate live engine nights, night.later seed 1987, mouse source at 16:9, manual ante. Left/right seated E+G before service use separate nights so the service grip is the first. Physical house card and flare purchase brings Sal within reach. The no-G control and both service attempts use the same purchase, pointer drag and time allowed to choose hands. The grip runs use a fresh G edge on the drawn cigar, releasing G on the next tick, then re-aiming at the live socket at first free opportunity after return. E stays down 220 ticks. No forced poses, fake dispatches or writes to game state. Diagnostic distances are millimetres. The unmodified no-G route supplies head Z at each absolute tick, not a visual judgment. The retry may not be reachable; a source rejection is not a stolen event.

Read paths at the base:

- src/hands/sources/mouse.ts:794–800,4010–4051: E+G needs free hands, a ray within 20 mm and a feasible wrist after lean. A reach samples its target once. A phase marked gripReach means acceptance, not contact.
- src/shop/hears.ts:1488,1696–1716 and src/shop/system.ts:1051–1056: fresh tracked, empty closing near a man's own thing; closer glass can win. The touch reader records grab.Sal and limits repeats to one per 30 ticks. src/shop/items.ts:205–211 keeps Sal's property. src/shop/temper.ts:205–227 coalesces the same event less than 90 ticks apart before raising it. Compare touch, raised, dispatched, game thing_done and Sal line cue separately.
- src/scenes/men/guardplay.ts:66–68 excludes Sal; physicals.ts:89–94 only remembers C9.03 and H1.04 for him. src/scenes/sal/built/PLAYED.md:178,208 distinguishes no standalone H1.16 line act from a named answer. src/scenes/sal/puppet/actions.ts:92,112–125 and system.ts:1367–1369,1483–1488 own that answer; a serve suppresses the start and does not retain it. A running identical answer does not restart. This is outside the permitted product directory. A line or ordinary service withdrawal is not sufficient evidence of the named answer.

## Result: 4 passed, 1 failed, no retry

The independent run and typecheck are preserved under deliver/looks/B14853 at agent/sal-input-b14853 c09510f2cd886483a40c231203214f6fa3156f17. Typecheck exit 0. The runner reports 23 selected adjacent guard and ownership checks passed, not a full suite. See run.log and adjacent.log for commands. Automated engine inputs, not a browser, headset or manual run.

Independent B14853 Vitest 4.1.12 log first.log, SHA-256 b4806fb0f80ec99086c15a4c7876370914b0d1ee7e9f35240f36bfc2b1182b94, JSON lines 5, 9, 13, 17, 20. The one red is service.test.ts:197, left first E+G acceptance expected true and received false. Keep it red. The remainder of the left assertions did not execute; the following are observations from the full 900 ticks recorded before assertion.

| Measurement | Left | Right |
|---|---:|---:|
| Seated G at 373, required arm mm (560 max) | 1093.156, rejected | 1108.438, rejected |
| Purchase G at 1055, required mm | 565.804, rejected | 556.917, accepted |
| Next fresh G, tick and required mm | 1057, 552.941 accepted | 1109 during H1.16, 664.977 rejected |
| Accepted grip closes, touch grab.Sal and raised hands.grab.cigar.sal | 1077 | 1075 |
| Real / collision wrist to previous cigar socket, mm | 142.785 / 311.148 | 128.857 / 128.857 |
| Sal blockedBy ticks across sample | 0 | 14 from 1077 |
| Game thing_done, then uncut H1.16 [start,end) | 1078, [1078,1241) | 1076, [1076,1239) |
| Named answer [start,end), ticks after line | [1248,1344), 7 | [1248,1344), 9 |
| Peak extra backward head Z vs no-G during H1.16, mm | 16.902 | 17.148 |
| Peak backward Z from closure during answer, mm | 569.001 | 574.005 |

Both seated tests had zero pinch and zero hand events. The matched no-G purchase had no grab, no H1.16 and no answer. Both active cases peaked at 559.999 mm arm extent, one uncut 163-tick line cued by the contact, one 96-tick answer, one temper point, no observed cigar off mouth after closure, no held object or unexpected poker change. No theft or ignored in-range grip observed. The first possible left G at this head threshold is not yet reachable; two ticks later it is. Right retry during speech is already out of reach. Neither pair produced two closures, so this is not experimental evidence for repeat suppression. No third left input after the accepted second edge.

The actual purchase action at contact is **take the money**, 948–1248, not serve. See src/scenes/sal/built/fine.ts:24 and src/scenes/sal/puppet/system.ts:78–79,1477–1480,1520–1525: B8342 preserves the take and holds the first answer until its end. The later serve begins 1384 left / 1380 right. Thus neither named answer overlaps speech; both play afterwards. The large raw retreat includes the return from collecting money, not displacement solely due to the cigar. The no-G comparison is a right-hand control, not identical geometry or gaze for each hand. It does not establish zero visible motion during speech.

Left also has lamp.reach at 1065, meaning proximity only (src/core/activity.ts:133–137), not proof the chain was taken. No lamp.on or lamp.out recorded. The JSON clayMm field measures hand.wrist, not a rendered fingertip or mesh; src/hands/system.ts:1096–1098,1138–1164 and src/hands/built.ts:31–38 distinguish collision wrist, chain and optional shown pose. The left wrist difference remains unexplained. No proof of a missing gameplay action in src/scenes/men.
