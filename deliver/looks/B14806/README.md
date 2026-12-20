# B14806 — A grip cannot arm a house-card tap

Base 802f114e207b3ee382032ad9355de4de2dd112cf. On agent/shop-release-intent-b14806, test only 9a1a04fa23764708bee0c21152a420ba97fe49df (red), then 939250a2ccf78a185ab4d295bd6a0de587724226 (green; only src/shop/touch.ts). Both runs use the same added tests and the public game; no private bundle or existing-test edits. This proof branch is separate from both.

## Mouse evidence

Read testResults[].assertionResults[].meta.trace in red.json and green.json, specifically drop.test.ts. Buttons are input ticks. Samples are post-step world ticks, one higher than the corresponding engine tick. No injected pose, grip, move or press; live night.later, room.v1, 16:9, seed 1987 with mouseHands and tablePort. Itinerary adapted from b5525acc508e7732d711d8dc661ea7ab427f7849, not a rerun of its reach/overlap tests. Tab left, down 298, ranking grip 320 (260 full samples), F, reverse Shift-wheel, carry +80/+50 mm over 40 ticks, up 570, next down 796 on a stack.

| Post-step tick | Left hand and measured index | Baseline | Fixed |
| --- | --- | --- | --- |
| 585 | ranking_card, 18.383 mm gap, raw pinch 1 | Armed by grip | Disarmed by grip |
| 586 | Empty, lastHeld ranking_card, letGoAt 585, gap 5.154 mm, raw pinch .8964844 | Still armed | Still disarmed |
| 587 | Empty, gap 2.674 mm, raw pinch .5, touching UV .967759/.700768; right gap 89.962 mm | shop.card.pick and menu opens; buy.card happenedTick 586 | No press, stays closed |
| 588 | Same index position; card pose now differs | Open on felt, gap −17.896 mm | Lying, gap +7.106 mm |
| 596 | Ranking card asleep; both runs | First free gap ≥12 mm after contact | Cleared already at 589 |
| 1073–1338 | $10 ante at 1073; stop 1338 | Still open, no order | Never opened, no order |

Arming states inferred from code, not injected or logged internals. Left tip, grip, tracking, raw and shown finger values match across the 31 saved samples 580–610; gap and UV depend on the changed card pose. No input presses in either run. Red fails on the extra buy.card move; trace records the later shop hovers as well. Green checks no shop press, menu transition, buy event, order, serving, held shop purchase or refusal; ranking pickup and stack push remain. Does not assert a voice line started.

## Controlled reader tests and scope

plates.test.ts uses isolated posed taps, not player sessions. Each hand independently: clear 50 mm empty, 25 mm holding a stack, 2 mm empty over Buy or Back, then 25 mm free followed immediately by 2 mm with the opposite hand occupied. All four baseline drops triggered the plate and swallowed the next stroke; all four fixed drops triggered nothing and the next stroke triggered just the intended plate. No waiting period added.

The fix changes the per-side index latch at touch.ts:384–385. A held sample cancels earlier arming, including clearance before the grip. Only an empty hand may arm at the existing 12 mm threshold. The 4 mm touch threshold, speed, debounce, actual tip history, physical contact and hover measurement are unchanged. Clearance can happen on the first empty sample. This handles a grip observed by the reader, not an unobserved catch and drop between samples. It does not try to infer subjective intent after a full empty clearance.

- Pickup and put use pose.heldBy before the loop (341–348). The card holder skips tapping and clears armed and hasTipBefore. Tracking loss, recoveryStep and awaitingOpen also clear both and skip the sample (355–373); the hands system stamps recoveryStep even on the final catch-up step (hands/system.ts:431–434). Missing card and reset reinitialize both latches. A malformed nonfinite pose without tracking loss is not covered: fingerOff can return infinite gap and null tip, leaving zero approach speed on the next valid sample.
- No later positive write to l.armed in the tick. The relaxed headset middle path needs consecutive eligible free samples, rejects a hold, and its separate middleArmed cannot override the index gate (257–290, 397–400). A 12 mm index gap cannot simultaneously cross 4 mm; middle contact also rejects that gap. Old occupied tip history therefore cannot provide speed for a newly armed contact.
- Left and right are independent. Existing simultaneous policy (401–408) checks lastTapTick before suppressing a second press; an already queued pick blocks another tap, a put alone does not. Another free finger can still open on the same tick as put. Neither concurrent input policy nor the separate hover/plate rectangle history changed. No claim of exhaustive overlapping gestures.
- Prior B14804 report 33a5ba5a6731cac9e77d80f566f1b5f7ba3e6ce6 documents t1 proxy overlaps, t303 reach and t313 wrist vs card. They remain separate unresolved observations, not cleared by this fix. No cutter, withdrawal deadline or prior closed trial reruns.

## Exact checks

Node 20.20.2, Vitest 4.1.12, verified external reference copy. Execute in the game checkout with dependencies present and at least 5 GB free. Use red on the test-only commit (exit 1, 5 failed); use green on the fixed commit (exit 0, 5 passed). Stock and typecheck are fixed commit only.

~~~sh
export VRPOKER_REFERENCE_COPY="$PWD/../out/matrix-refs"
mkdir -p ../out/b14806
df -h .
timeout 600s node_modules/.bin/vitest run --retry=0 --reporter=json --outputFile=../out/b14806/red.json tests/shop-release-intent/
timeout 600s node_modules/.bin/vitest run --retry=0 --reporter=json --outputFile=../out/b14806/green.json tests/shop-release-intent/
timeout 720s node_modules/.bin/vitest run --retry=0 --maxWorkers=2 --reporter=json --outputFile=../out/b14806/stock.json tests/house-card-tap/desktop.test.ts tests/shop.cardhands.test.ts tests/shop.touch-controls.test.ts tests/hands.scripted-card.test.ts tests/hands.controller-price-loss.test.ts tests/shop.finger-alloc.test.ts tests/house-contact/ tests/house-reconnect/ tests/hands.mixed-contact-return.test.ts
set -o pipefail
timeout 300s npm run typecheck 2>&1 | tee ../out/b14806/typecheck.log
~~~

stock.json exit 0: 69 passed in 10 files, zero skipped. Desktop 5 (felt tap at ante and with right fan, leave/return, blur cancel, leave after up and Tab, border hold pickup); shop.cardhands 21; touch-controls 8; scripted-card 2 (including left holds/right cancels); controller-price-loss 2 (either holder, loss over Buy, partial withdrawal insufficient, clear then tap); mixed-contact-return 20; finger-alloc 4; house-contact 5; house-reconnect 2. Typecheck exit 0. App/browser event dispatch was not tested; desktop cancel is a source event.

Free disk was 8.6 GiB at launch. During stock, preparing a separate detached checkout for B14805 temporarily reduced free space below 5 GB. No tests started below the floor. That new worktree excluded pipeline by sparse configuration; initial archive setup was stopped before execution. No render, manual QA signoff or full-suite claim.

## Opposite-hand cancellation follow-up — still RED on reach

After the first checkpoint, 7.5 GiB free and the external manifest reverified. Detached 939250a2ccf78a185ab4d295bd6a0de587724226, no further sparse changes. The exact untracked test from fc32c19c4757e38b2027e8355d2eef805a791f63 had the same blob 77a9e6af8b0ac656064470f6de57511e35f60e57 before and after. Local node_modules linked to the original fixed checkout. First collection failed before tests: missing pipeline/blender/sal/sal.json in src/faces/rest.ts (cancel.log, exit 1). Linked the unmodified same-commit pipeline directory to supply imports; no product or fixture edits. cancel-ready.log is the single executed test (exit 1, no retry).

~~~sh
git archive fc32c19c4757e38b2027e8355d2eef805a791f63:tests/house-cancel --prefix=tests/house-cancel/ | tar -x -C .
git hash-object tests/house-cancel/night.test.ts
df -h .
VRPOKER_REFERENCE_COPY="$PWD/../out/matrix-refs" timeout 180s node_modules/.bin/vitest run --retry=0 --reporter=verbose tests/house-cancel/night.test.ts
~~~

Live night.later 1987, fingers-only scripted hands. At the ante prompt, right take house_card, look, wait .4 s; left tap lighter then Back; right put at [.005,.286], rest, wait 180 ticks; push one stack. Right index opened from lying t280 at 2.674 mm before right grip t281. Left selected lighter t405 and Back t507. Put t594, asleep t604, zero sleep drift, $10 ante t987, next turn t1861 with $190. Only the four intended shop presses, no order or purchase. The strict assertion at line 180 still fails on reach first at t270, peak right arm 579.756 mm t302. No retest.

The complete HOUSE_CANCEL payload matches the earlier public run at 8fb0524747199cb5a2b56e2070547d9236af8967, including the reach failure. Both commands return fee377588d876256760cc61ed72ebc7f2fa7f1f5d016cc4f8b6397cf76d52c74 (strip terminal prefix, retain newline):

~~~sh
git show 8fb052474:deliver/looks/B14805/public.log | rg -o 'HOUSE_CANCEL \{.*' | sha256sum
rg -o 'HOUSE_CANCEL \{.*' deliver/looks/B14806/cancel-ready.log | sha256sum
~~~

Fresh approach after release is distinct from a trigger press. In the passed stock house-reconnect cases (trigger down and up), a lost left controller returns on the print, slides, and when held down even withdraws to 50 mm and returns without action. Trigger 0 and 20 ticks do not press. A fresh approach to 60 mm over 25 ticks, then −2 mm over 9, hold 6 and retreat 15 produces the requested single action, including Back and Buy; one ball, $190 left. In controller-price-loss with either holder, 8 mm rebound and return cause no purchase; 60 mm withdrawal then deliberate tap buys one $20 flare. These are headset/controller frame inputs, not a hardware session. For an actual object release, the immediate next 25→2 mm Buy/Back strokes were isolated reader controls, not that same mouse night.
