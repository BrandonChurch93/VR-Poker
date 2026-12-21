# B16657 — stock Phase 6, private QA only

At bce6a38ce4e8fdbc14f8894ad66dc21020ae9c76 (tree ea97d8b0adc45c7e26137505df60467a9af4d00d), one unchanged `npm run gate -- --phase 6` ended **exit 1: FAIL, 1 of 14 lines not passed: 0 FAIL, 1 NOT MEASURED.** The sole outstanding line is judgment by eye, explicitly unmeasured in tools/lib/gate3.mjs:689. No release or visual approval. [Stock output, exit and audit](runB16657.log).

## What the lines demonstrate

- 1: 15/15 detached reference hashes, unchanged before and after. No original directory in this worktree. Git tree IDs/status pathspec only (tools/gate.mjs:95–106; tools/lib/reference-setup.mjs:19–68); VRPOKER_REFERENCE_COPY pointed to out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest Git ID 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0.
- 2–5: 18 catalog items; both purchase cases passed, all 125 events raisable and each has a named gag. This tests parity and behavior, not how convincing each act looks.
- 6: [shop parts](phase6.parts.shop.json) 38/38; 0/921600 flagged pixels in [one diagnostic](phase6.standins.seat.bce6a38ce.png). [Record](phase6.standins.seat.bce6a38ce.png.record.json): stock night.first short take (not a full night), seed 1987, eyes frame 33, rough preview 1280×720, Chrome for Testing 159.0.8154.6 ANGLE Vulkan SwiftShader. No added acceleration, quality override or alternate launcher. This is not a beauty view.
- 7–8: both comeback cases passed including all five protected kinds within three seconds. The seed 101 gauntlet uses separate Game and ShopEngine instances, seven products plus hand gestures, pot and card-count checks and tick advancement. It targets ante, before_draw, draw and after_draw but asserts only at least two stages (tests/shop.comeback.test.ts:89–174). It does not establish the literal every thing × every man × every hand state in kit/13-SHOP.md:118.
- 9–11: house card, cigar and cigar cutter held in their core grips for 151/144/144 ticks. [Entire stock hand record](phase6.hands.json): 17/17 unique grips measured, passed, no reasons; 3886 ticks, 2436 held at 60 Hz, stock seed 11 with card fan 4 and lamp chain 2. No separate hands run.
- 12–14: shop sheet and unit still tracked by filename. The latter's existing record says a63e13562, show.things, shop.things frame 4, not this join. No current five-view proof or judgment. Missing decision: inspect shop.card, shop.big, shop.things, shop.hair and shop.clip (tile tap, stacks, Sal slides hairspray, spray through lighter flame, responses) per kit/07-QUALITY-BAR.md:110. No score inferred.

[All Vitest assertions](phase6.shop.vitest.json), not just gate regex matches: 163/163 passed, 0 failed/pending/todo; buying 6, comeback 4, disposal 7, flow3d 3, gags 135, items 8. This is not the entire test suite.

## Execution bounds

Three starts, none over estimate. [First setup](prep16657.log) 120/240 s stopped before dependencies on unquoted Git object spec for a spaced shop export name. [Continuation](prep2B16657.log) 120/240 s verified all three paths quoted, copied matching locked dependencies excluding Vite caches, clean sparse checkout. Third start: stock gate 300/600 s (135 s elapsed), then same shell chained read-only JSON audit 30/60 s (<1 s); audit success does not replace gate exit. Offline npm, no lazy Git fetch during gate; each preflight above 7 GiB including 2 GiB projection. Input hashes in setup logs and output hashes in run log. No game, test or verifier edits.
