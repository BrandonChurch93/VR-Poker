# B14872 — paid dice, a complete hand and voluntary Leave

The second signed-out desktop visit passed on the clean local play package at 2e4a0c8cf539cc4177abd76f31b5770db9599a67, tree da2de69cdf2eb560c7e28160082d4b583b0f6519. It started and ended at a visible, enabled Sit down button. This is a deterministic headless desktop observation, not a headset test, production visit or wall-clock performance claim.

## What happened

The lobby started from a new cookie-free browser context at seed 1987. The visitor used the real Sit down button, mouse taps on the printed house card and ordinary desktop keys. Public state, projection and the diagnostic clock supplied observation and tick pacing only. The printed controls were located from the current card pose and layout outside the browser. No order, move, inventory or world state was written directly.

- A tap opened the card on Buy it again. Pair of dice and Buy caused a single $10 game-money debit at world tick 4069 and one served purchase, bought.1. No outside transaction occurred.
- E, pointer down and E up brought both bought.1 and bought.1.2 into the right hand. Mouse up toward Sal at 5009 launched the pair together at internal tick 5032. The companion hit first at world tick 5053 and the primary at 5054. One hands.throw.sal response names internal tick 5052, the first impact. The primary settled on the table showing three; its companion went to the floor showing four. The room's original dice are not the purchased pair.
- A paid the first $10 ante at 5641. Space checked at 6537. The 1 and D keys traded one card at 7171. A called $20 at 8272, S showed the hand, Sal received the $100 pot at 10362 and the hand ended at 10482. The player's balance was $160. The second ante at 10857 left $150. Five cards and the next betting decision were observed at 11738.
- W raised the watch, H opened help and holding L initiated voluntary Leave at 12170. The game reported one hand played, reason left, at 12894. The player returned to the unseated lobby without a reload or second sit. No refused moves or page exceptions occurred. Chrome logged one Canvas2D readback performance warning.

Times above are post-step world ticks unless marked internal. The second receipt includes 12,882 observed steps, 32 trusted keyboard/button events, projected inputs, state transitions, flight trace, game and table events, browser console, and the package stamp.

## Limits and preserved failure

The first probe (76532a96524de4d515f01c9bc18364fc73bede2c) asserted an enabled button at the instant the game API was ready. Sit down was visible but still disabled. It stopped before any click; see first.log and first/receipt.json. The second probe (b16d0bf59fd0b48284a2e3a768ac2bf54f1843f6) recorded the same early condition and waited until the actual button was enabled. Neither game code nor pass conditions changed.

All six 1120×630 JPEGs were reviewed unmodified. The hand partially covers the menu in 01 and obscures the grip near the glass in 02. The paid pair is visible in flight against Sal in 03. In 04 and 05 the player's card backs extend past the lower frame edge and the dice detail remains open on the table; neither prevented play. In 06 the watch arm is still visible behind the returning lobby. The state receipt, not a still, proves ownership, debit, card count, payout and response count.

## Reproduce and audit

Use the exact clean game checkout, a verified external reference copy, over 5 GiB free, the locked dependencies and npm run build:play. From the game root run node --import tsx /path/to/proof/tests/dice-visitor-b14872/visit.mjs /fresh/external/folder. The harness rejects a different package stamp or dirty checkout. The proof-only branch does not build the game.

From the proof root run node tests/dice-visitor-b14872/check.mjs. In this folder run sha256sum -c SHA256SUMS. The raw build and visit logs include job limits and disk checks.
