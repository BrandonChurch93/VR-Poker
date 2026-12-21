# B15155 · Single private desktop visit, stopped before the release

This visit is incomplete. No player card was gripped, thrown or recovered. It cannot establish a lateral floor loss, a pop, contact, or the safety of an existing return. No retry, retarget, fixture, replay, script edit or product change.

## Scope and history

L 77744960e84f712b58a7f8d3af8bb9789b1d02b8, tree f68a03791206c5a835b3e041dae07288944e29f9. Signed-out Chromium 159.0.8154.6 via tools/lib/browser.mjs on loopback Vite. Real live RAF, no step/play, clock intervention, screenshots or manual world writes. CDP logging adds overhead; no performance claim.

Planned new circumstance: opening betting turn, right fan, left pinch slot 1, single low lateral release toward the left in front of the crate. Not the legacy slot-2 scripted right toss, B14874 targeted slot 4 at Sal, B14988 tracking change, B15076 high fan miss, or B15093/96 and B15100 rear slips. Only Sit and A occurred before the wait expired.

## Invocation and failure

Job 64175, one attempt, 13 GiB free, 3 min estimate / 6 min cap. UTC 2026-12-21 02:00:22.510–02:02:58.019. Query ?seed=15155&preset=night.later&tier=rough&w=480&h=300. 960×600 viewport, actual canvas box (0,30;960,540). After A, the 90-second Playwright wait for You:turn expired with Sal:open_round still pending. The harness closed the browser and exited 1. This is a harness timeout, not an assertion of a stalled game.

    page.waitForFunction: Timeout 90000ms exceeded.
        at prompt (/home/user/workspace/cards-b15069/[eval1]:64:29)
        at visit (/home/user/workspace/cards-b15069/[eval1]:71:24)
        at async file:///home/user/workspace/cards-b15069/[eval1]:91:1

## Retained trace

visit.jsonl.gz SHA256 8712c074119758ae9d4b9f34587d705bf985639d815ce581e0c4d1d78e533540. First row: exact external test function including planned, unexecuted steps. Other rows: instrumentation locations, page inputs, output and state. Read as data only. The inputs are engine input ticks; the submitted poses are world ticks. Data from a private local game only.

- 964 consecutive inputs 0–963. Player ante at 272, A paid once at 312. Deal done 613. At 963, card.20 is still on the table in slot 1. No measurement of release height or reach is possible.
- On each of the 652 input rows 312–963 there were 52 distinct card IDs. Physical cash vector [You,Vince,Sal,Donnie,pot] in tens [19,19,19,19,4] matched the ledger: $190 each plus $40, total $800. Count one per pile stack, five per roll, and the pot separately, per money.ts and config/showcase.json.
- 129 desktop submissions logged after the positive-call guard. First four input pairs null. For each of the next 960, tick matched the input, previous head matched the most recently logged submission exactly and both FOVs matched within 1e-8 degrees, using vertical FOV and aspect for horizontal. These are not compositor receipts.
- 46 slot-1 draw-point samples resolved after render overrides, all matched a submitted world tick. Multiplying the resolved centre by camera inverse then projection and dividing by homogeneous W placed all 46 within clip limits. At world 620 the stands override drew [−0.027,0.75395,−0.367]; at 961 the ordinary row drew [−0.074,0.74015,0.418], normalized [−0.11897,−0.94710,0.82140]. Centre only, not full-card, pixel or occlusion proof.

## B15154 · Static regression cross-check only

210c10b to L: src/capture 977be792, core 10bf12e2, hands 5da06947, scenes 0f5a7811 and tests/B15121 91e33413, B15128 8f75d7ee, submitted-view-b15128 fd8af6cf are identical trees. Only Help copy and four desktop-layout test files changed outside protected references. B15121 prior 3 and 2 passes: 53d91f1 tests/B15121/after.log and live1.log; compatibility reasoning: 11b4503 tests/B15139/compatibility.md. B15128 prior 3 passes including legacy fields: 56317aa tests/B15128/green.log. Adapter prior 3 passes: 92f48ec deliver/looks/B15128/vitest-1.log on 27f2f9a. One ordinary mouse floor return: 11b4503 tests/B15139/flight.log on 210c10b. These are not reruns on L.
