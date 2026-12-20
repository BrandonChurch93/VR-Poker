# B14829 — a tab switch while reading rankings

The left hand kept the card until a fresh press resumed the carry. There was one ranking pickup, no unintended wager or shop opening, and no reset between the first read and the second deal.

## What happened

- Seed 2, normal Sit, first ante pending. Pickup 3639, F read (01). Trusted game blur 3769, other tab focused, trusted pointerup there, game focus 3830. Focus emulation was off. Headless Chrome reported hidden=false throughout: this proves tab focus loss, not a visibilitychange or OS minimize.
- The same left grip, card pose, wrist pose and head pose persisted from 3769 through 3952 inclusive (02), including an F while latched. Fresh down 3952, Shift-wheel +100, move and up 4162. Release 4178, asleep at home 4188 (03). Original position and orientation restored. Cash $200 and pot $30 throughout the ranking sequence. No other hand took anything.
- One $10 stack for ante 4708 (04), knock check 5930, draw fan (05), replace the eight with a four 7200, check 8309. The player read the pair (06) and showed a pair of fours 9204. Sal took the pot 9843, hand ended 9963. Second $10 ante 10664, five new cards and You to act 11512 (07), $180 cash / $40 pot. No spend, order, move refusal, console warning, page exception or failed attempt.

## Evidence and reproduction

Clean private build 52296c6269e4399e2a4c3c7991b70fd5dc9e57b7, tree 10a0eb5e26310d0a01c82b4a15769ffd00c6ee00. Proof only from public 802f114e2. From the clean game tree, with reference copy configured, npm ci and npm run build:play, run `node /path/to/proof/tests/rank-tab-visitor/desktop.mjs /new/external/folder`. Native 960×540 first-person Chrome JPGs. Real browser input via Playwright and browser-level pointer press, foreground tab switches, no DOM event injection. Diagnostic clock step, projection and observation only. Not a frame-rate or headset test.

In receipt.json, dom rows are page, event, trusted, focus, hidden, game tick if available, buttons, code, wheel delta, shift, x, y. Frames record all 773 ranking ticks: tick, phase, left and right holds, ranking holder, location, sleep, left wrist position and quaternion, head position and quaternion, ranking position and quaternion, shop open, cash, pot, pending action. Changes, selected game events and hand moves use observed post-step ticks, one later than some embedded game timestamps. The receipt includes console messages and the clean build stamp. Run `sha256sum -c SHA256SUMS` in this folder.
