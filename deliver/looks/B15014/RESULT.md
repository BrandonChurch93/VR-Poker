# VR Poker — B15014 · wrist help and the ranking card

MEASURED on clean test commit `9d8a04b198eafb39b44d5655519425c9640a000f`, product unchanged from `f61b14f98e931ae7ce7a3dabcb382cad50e67450`. Scope: B15006 map row 154, blob `e09f9a04013caf82a324a00d94fefc91451b730d` at `1a8723a3188628ebfc80f7595f81f139d9a33268`. Approved tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`: 15/15 external-copy hashes, 14/14 keys and 16/16 Git blobs checked. No product, asset or prior test edits.

## Replay

From project root with package dependencies and the shipped JSON present:

```sh
npm ci --ignore-scripts --no-audit --no-fund
NO_COLOR=1 node_modules/.bin/vitest run tests/B15014 tests/hands.qa5-watch-rank.test.ts --reporter=verbose
node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --skipLibCheck --strict --resolveJsonModule --types node,vite/client tests/B15014/wrist-pair.test.ts
```

MEASURED: 6/6 pass across two files in 13.32 s; targeted strict type check exits 0. The public list supplied 772 items, 635/657 lines timed, 597/635 word rows kept. Install estimate/cap 60/120 s, checks 45/90 s each; above 5 GiB free at each start. No renders, synthesis, audio mix or deployment.

## Two independent tracked turns

Live night.later seed 2, full engine, no autoplay. At each tick only the head and synthetic 25-joint hands feed trackedHands, with one deliberate four-tick right-hand outage. No injected button, object ID, fact, movement command or speech. Both hands physically ante one stack and reach the player's free check at tick 1494 in their respective nights. The five dealt cards have a game rank but were not lifted. Neither the name nor its UI plate appears during either reading. No hand, stage, game cash, physical money or pot change during consultation. No refusal, purchase, money spent or wrong player move.

| Player action | Fact tick | Moment and line | Start = play, end | Manifest seconds | Next player draw |
|---|---:|---|---|---:|---:|
| ranking_card.pickup | 1714 | B11.m01 · Vince · B11.02 | 1843, 2008 | 2.75 | 2926 |
| watch.help | 1788 | B11.m02 · Sal · B11.05 | 1843, 1965 | 2.04 | 2905 |

Each start carried its own fact tick as setOffTick. Each had exactly one matching line play at gain 1, rate 1, from that man's mouth, with neither silent nor notLoaded set. No B11 tip queued or started before the relevant fact. The identical start tick in different nights is not evidence of a shared trigger.

- Right thumb and index pinch on paper after a forward lean. Open hover gives nothing. Card held on right, hinge 1, centre 0.353503 m above felt, face normal dot direction to eye 0.942736. Returned to table, hinge 0; no dial tap.
- Raising the wrist and restoring tracking on the dial give nothing. Withdrawal and fresh index contact open at 1788, standing help height 0.140192 m. A fully reopened hand then touches Seat for 18 ticks and withdraws; no reset or leave. Second dial tap closes at 2115 without another fact or line.
- Each reading ends with one physical left knock, accepted as check; no player bet, call or fold. Both reach the draw decision.

Existing QA control, seed 1987 at ante: mouse pickup 437 → B11.02 at 449; mouse help 522 → B11.05 at 534. Script control pickup 400 → 412 and help 522 → 534. These four controls are not counted as tracked visits.

## Attempt record and limits

Initial sparse checkout omitted sound and pipeline JSON: Vitest collection stopped before execution. Initial TypeScript invocation needed --ignoreConfig, then reported those missing imports. Restored required sparse paths. First executed pair at `de1e87ac540665f61ee5154240cb1d9095b81c3a`: controls 4/4, tracked 0/2. The carried-centre wrist pose used as a bare reach took the neighbouring house card; the reconnect path did not meet the short Seat test. These observations do not isolate a product defect. The second executed pair used a measured on-sheet pinch and lean per hands.guide-edges, plus full reopening and a clear approach above both labels per hands.watch-reconnect. No check was relaxed. Three Vitest invocations including collection, three targeted compiler invocations including setup.

UNKNOWN: actual headset reach and feel, rendered text legibility, human comprehension, decoded sound or audibility. This pair does not reveal the fan to test positive hand-name placement or interrupt an already speaking voice. The first trigger is pickup, not proof the player has finished reading.
