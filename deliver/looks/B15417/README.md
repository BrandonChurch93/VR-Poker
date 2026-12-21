# B15417 — Sal's lit cigar answers the fire

Base bd058c941d5f33c9c51c5f5eac2b0373a860e710 (AC + B15412). Frozen checks 1c5b841899935034c821b8a3db9a2ce84080228c, candidate 2d719875f420b4244df2958e14ce358c3f46a4c6, tree c696259105136d3288707826f615498148564239. The test stayed at SHA256 cec8a28c69ac0cd5a3887f95116797d2ac7a23fe37d9dc8ca3a54e9ba03ccd54.

In script/lines.json:13805–21 G4.08 calls for a sooty Sal with a brighter cigar. His existing answer and speech stay untouched. A new mechanical soot application to Sal supplies the hit tick, not the subsequently extended visual soot hold. Prior and current dousing veto the stamp; a later dousing, new night or expiry removes it. Both Tripo tiers keep the same materials and the room cutoff. The response shares the fire ball duration (0.7 s), using the hotter of his ordinary puff and a smooth decay, never their sum.

The night.later test uses seed 1987, a shop.buy:hairspray press, served can bought.1, scripted hand pickups, a lighter flick and a led wrist and trigger. No scripted target or injected fire. Gap 0.085868 m, Sal in stream, cash $180. Both global and targeted fire dispatched for tick 1403; G4.08 started at 2376 on both runs.

|Ticks after fire|Baseline gain|Candidate gain, rough and film|
|---|---:|---:|
|1|0|7.98661|
|10|0|6.85542|
|21|0|4|
|42, 54 and delayed line|0|0|

Gain is the drawn clay_ember emissive intensity above that same tick's unmodified puff and mouth contribution. The maximum allowed is base + 8. This measures materials via drawAt, not displayed pixels or headset visibility.

Separate ShopEngine controls, direct uses and rough draw: room-only fire, Donnie, prior and coincident wet, frost, prior blast, subsequent blast missing Sal, release, dry-off, thaw, legacy world without a stamp, new night and ordinary idle with soot still present. None added heat. A fresh hit after reset still added 7.98661 on the first published tick. No smoke, shader, geometry, sound, script, policy or poker edits.

Two starts, 40s estimate/80s limit each, >11 GiB free. Command: `timeout 80s node_modules/.bin/vitest run tests/B15417/heat.test.ts --reporter=verbose`. Raw base.log 12.52s exit 1 (positive gains both zero); candidate.log 12.28s exit 0, 2/2. Third start reserved for integration.
