# B16743 — draw during a returning fan

At edca8df729a99e8aea8b23bd44518634c69ebfeb, seed 2, first live draw, neither shortcut lost, duplicated or stranded a card in the player's hand. This is a bounded desktop input diagnostic, not a whole-hand, VR, capture, waveform or replay test.

## What changed from earlier coverage

The mouse toss test (tests/hands.mouse-cardtoss.test.ts:321–348) waits for return before trading. Interrupted-card and returning-fan handoff cover loss/reconnect, B15483 a stale knock, B16685 a house card; B16582 was read-only. Here the hand stays connected: toss all five at Vince with Shift+T and use pokerKeys while all five have live return paths. No direct edits to cards, hands or poker state. No product or existing test changes.

## Observations

Both runs released at 6009. Five Vince contacts gave one hit.body sound at event tick 6022 and one hands.cards.vince dispatch (C10.m03, 6022, given 6023) per run. These are observed event rows, not assertions about audible completion. Trace t is the observation clock; embedded event ticks can be one earlier.

- 2,4,D at 6027/6029/6031: one cards_past_line [1,3], one swap of two and a cards.slide. Cards 26 and 45 went to discards without returning to the row. Cards 15, 11, 42 returned in place by 6054; replacements 9 and 36 settled by 6104. Sal A5.27 started 6043 and C10.07 started 6133.
- Plain D at 6027: one knock, one zero swap and a table.knock. All original cards returned in place by 6054. Sal A5.31 started 6039 and its scheduled end 6249 is beyond observation; no conclusion about later speech.

After the decision step plus 180 ticks (6212/6208), physical and poker rows agreed, five cards each, no active card throws or stale original-card paths, and dollars remained You 190 / pot 40 / total 800. This does not test a betting check during flight, an unreachable single card, or other timings.

## Starts (2026-12-21 MT)

1. 09:33:30–31 setup, 90 s estimate / 180 s cutoff; 17,510,162,432 bytes free. Detached approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 14 config keys, manifest and 15 hashes checked. Existing dependencies.
2. 09:34:42–09:35:02 diagnostic and scoped TypeScript, 150 s estimate / 300 s cutoff; 17,510,076,416 bytes free. Both cases PASS, measurement=0, scopedTsc=0. Exact commands in boundary.log. No third start.

Both starts reserved 5 GiB plus 512 MiB projected growth. Raw boundary.log SHA-256: 4a00f38610b4167952ffe6c03d6fa190f56b7c57a721fb320fb179a774b3cf56.
