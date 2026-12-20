# B14840 — the game tab actually became hidden

The native desktop run passed. Two targets in one Chrome window switched foreground tabs under Xvfb. The game reported a trusted visibilitychange with document.hidden true and visibilityState hidden before the other tab received pointerup. It returned to visible with the same card in the same grip. Neither event was synthesized by script.

## Trace

- Normal Sit, seed 2, first hand waiting for You ante. Browser pointerdown 3617, left ranking pickup 3639, F to read (01). The game lost focus and went hidden 3769. At 3770 the game still reported hidden, while the other tab reported focused and visible. That tab received the trusted button release. Game visibility returned to visible and focus returned 3830 (02 taken at 3920).
- Over 183 stepped ticks from 3770 through 3952 the wrist, head and ranking positions had zero drift. A fresh press resumed the carry, then Shift-wheel, move and release returned the card to its original resting pose (03). No shop, order or payment during that sequence: $200 cash and $30 pot.
- One deliberate stack push paid one $10 ante at observed tick 4708. At 5851 You had five cards and the turn, $190 cash, $40 pot (04). No console warnings, page errors or rejected moves.

## Why both runs are here

First, visibility.mjs launched headed Playwright with a fresh context and focus emulation explicitly disabled on the attached sessions. Blur and away release occurred, but the game remained visible. Its strict assertion failed; see miss.json and miss.log. This is not visibility proof.

Second, native.mjs launched the pinned headed Chrome in an isolated profile without background overrides and used Playwright connectOverCDP with noDefaults:true on Chrome's default context. It switched tabs with bringToFront. No visibility override or page lifecycle command. These configurations differ in more than one setting; this comparison does not isolate a single cause.

Clean local build 52296c6269e4399e2a4c3c7991b70fd5dc9e57b7, tree 10a0eb5e26310d0a01c82b4a15769ffd00c6ee00. From that built tree with reference copy configured, run `xvfb-run -a node /path/to/proof/tests/rank-tab-visitor/native.mjs /new/external/output`. Use a fresh output and sibling profile path. The diagnostic clock is stepped, including while hidden; this proves native browser visibility and input behavior, not background wall-clock timing or audio playback.

In receipt.json see windows for window and target identity, dom for page, event, trusted, focused, hidden, tick, buttons, code, wheel delta, shift, client x/y and visibilityState. The away tab has no game tick. Frames list tick, phase, left/right grips, ranking holder/location/sleep, wrist, head and ranking poses as alternating position and quaternion, shop open, cash, pot and prompt. Events are stamped by observed post-step tick alongside the original event. Verify with `sha256sum -c SHA256SUMS`.
