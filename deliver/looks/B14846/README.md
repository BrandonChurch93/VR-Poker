# B14846 — hide the game while Buy is still down

The interrupted press did not place an order. A fresh press on the same $10 lighter price produced one charge, one physical lighter and no duplicate. One separate $10 ante then dealt five cards.

## What distinguishes the two presses

The right hand held the house card. With the lighter detail open, the left button went down at 3939. The left index approached Buy: gap 50 mm at 3957, 35.689 mm at 3960 and 24.000 mm at 3961, centered over Buy but not touching (01). The game received trusted blur and visibilitychange to hidden at 3961, with no intervening button up. The other tab received the trusted release while visible and focused. The game became visible again at 4022. At 4172 the lighter detail was still open, $200 cash / $30 pot, no order, hold, spend, service or delivery (02).

Fresh down 4202 and up 4210. At 4224 the reconstructed finger result exactly matched the interrupted one at the same offset of 22 ticks. Two ticks later the finger first touched Buy and the first order appeared (4226). This is the measured timing of the fresh press, not an assumption about the hidden tab.

One money_spent event for the lighter at 4227. Order bought.1 moved through reaching_under and sliding to bought at 4836. The receipt records the same ID on the table at 4936 (03) and through the deal. Back and put-down closed the menu. One stack paid ante at 5825. At 6968 You had the turn with five cards, $180 cash and $40 pot (04). No console warnings, page errors, move refusal or failed attempt.

## Verification

Run `node tests/price-hidden-visitor/check.mjs deliver/looks/B14846/receipt.json` from the proof root. The offline checker compares the active inputs, finger geometry and ledger. Run `sha256sum -c SHA256SUMS` in this directory.

The clean private build was 52296c6269e4399e2a4c3c7991b70fd5dc9e57b7, tree 10a0eb5e26310d0a01c82b4a15769ffd00c6ee00. From that built tree with the reference copy configured, use `xvfb-run -a node --import tsx /path/to/proof/tests/price-hidden-visitor/desktop.mjs /new/external/output`. Use a fresh output and sibling profile path. Headed Chrome default context, noDefaults, two targets in one window, real foreground activation, seed 2 and normal Sit. Browser input only. Clock stepped for observation, not a wall-clock or audio test.

In receipt.json, dom records page, event, trusted, focus, hidden, tick, buttons, code, wheel delta, shift, client x/y and visibility state. Frames pair sampled browser hand and card states with geometry computed outside the page by fingerOnCard. The ledger records nonempty shop states when they change or a step batch begins, so repeated rows are not additional orders. Events include observed post-step ticks beside original event timestamps. The older felt-card blur case in tests/house-card-tap/desktop.test.ts sent up before cancel, not an active press interrupted by native tab hiding.
