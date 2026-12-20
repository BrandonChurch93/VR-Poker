# B14827 — actual case beer, opener, return to poker: RED

Base 802f114e207b3ee382032ad9355de4de2dd112cf; agent/grip-life-b14827. Inventory: 7b7ac75805acf7d41b5acf9c3e8a74359de3637c deliver/looks/B14803/README.md:22–23. Neither stock hands.mouse-beer nor hands.qa5-beer-case combines the opening with every-tick grip checks and payment. B14799 checked staged retakes, not the initial case closure through a pop. No product or stock-test edits.

## Reproduction and evidence

Set VRPOKER_REFERENCE_COPY to the verified external copy directory only. Its MANIFEST.sha256 passed all 15 entries. At least 16 GiB displayed free before each run. Both npm run typecheck exits 0. Two plays total, no render. ANSI stripped from logs. Each LIFE JSON has scene observations in metres except depth, thumb, error, drift and closure depths in mm. Cues/payment use engine event tick; observed poses use post-step world tick, one later.

- 206d1a6a738fb81ffc4dae1ea4253917a01ffdd4: npm test -- tests/grip-life/ --reporter=verbose → original.log, exit 1. Only original existed here.
- e2cb41cc79dc5a884c04ad9ee7a0b6d7193a40b6: npm test -- tests/grip-life/ --reporter=verbose -t 'physical ante: free' → free.log, exit 1. Original retained with same inputs and checks, not replayed. Only additions are parameterization, control planning and closure logging.

Live night.later 1987 manual byHands from You ante prompt 250. Tab to left, no-lean empty control, E lean, case top click, upright bottle carried to felt, lean to crate opener, pointer over real sealed bottle, put opener down, click/drag stack.You.14 through line and release. Native room.v1 16:9 pointer, key and button events only. Right tracked and empty throughout both; max reach 523.827 mm. No autoplay, menu or shop intervention detected. Neither route changed the wager before ante release. Both paid exactly once: player $200 → $190; pot $30 → $40; Sal shuffle then deal. No scripted wager or substitute object.

## Primary result: real use succeeded, strict contact failed

- beer.take 684, beer_bottle.0 in L 685–932, sleep 938. At 685 already 31.332 mm depth vs 4. No earlier overreach. Thumb max 3.236 mm vs 8. Six partial ticks within seven.
- L bottle_opener 1257–1667; 15 consecutive steady-cap contact observations, nearest 18.362 mm vs 55. Actual beer.pop 1489 matched thing_done, bottle unsealed and newly launched cap from that ID. Opener depth 2.002 mm, seated thumb effectively 0, six partial ticks. Sleep 1679. Physical stack held at 1896, up 1988, paid 2081; end 2348. Minimum hands/head gaps 50.413/227.996 mm.
- Both cursor requests blocked: freePlaceNear at up moved bottle 70 mm and opener 186 mm. Not free-target failures. Bottle slept at release XZ; opener moved another 8.997 mm in X before sleep, ending 194.094 mm off cursor. Neither moved after first sleep. First L arm violation 1650 during opener lay while still held, 562.112 mm vs 560; max 617.947 mm. Not a pre-grab or cap failure.

## Free-place control: accurate rest, no pop

Same gesture policy and limits, point at freePlaceNear answer with 12 mm planning margin before each carry; zero-margin check at up. This is a geometric placement control, not proof of seated reachability. It selected distant beer XZ (−.237852,.101529), opener (.163054,.257498). Both rested within 0.00008 mm of requested XZ with no subsequent drift. First L reach fault 831 carrying bottle; opener reach fault 1469; max 989.771 mm. Nearest cap distance 217.006 mm. No pop, so use failed; payment still observed 2247. Minimum hands/head gaps 29.417/227.996 mm.

The identical initial take isolates depth from later aim. Wrapped true; first four post-step depths at 685–688 were 31.332, 27.624, 18.579, 8.889 mm while reported curls were all zero. At 689 depth 1.590 mm; full at 691. This is the stock skinDepth round-wall measurement, not the separate bounding proxies. Inspect src/scenes/table/beer.ts:95–107 (spawn at grip point), src/hands/system.ts:768–825,940–942 (initial relative pose, blend and wrap) and src/hands/grips.ts:448 onward (depthInHeld); no causal fix claimed.

Strict proxy negatives are separately retained in each LIFE.proxy, including stack, released bottle and glass bounds. reachOf against wrist/tip/knuckle spheres can include intended contacts; these do not establish mesh penetration. All readings including pregrip were collected through the payment window even when an earlier assertion would fail. No threshold changes. Neither play is a green grip gate.
