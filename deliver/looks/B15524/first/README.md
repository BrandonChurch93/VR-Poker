# B15524 | Keys deadline, start 1 of 3

Startup blocked, exit 1 in 0.405 s, 2026-12-20 21:38:25 MT. No assertions ran. This consumed one start but is neither a gameplay failure nor a pass. The 45 s estimate and 90 s cap held.

The [gate](gate.log) records the command, SHA, parent, tree, helper, lock, runner versions and external verification. The external whole reference copy passed 15/15 but I did not export VRPOKER_REFERENCE_COPY for the runner. Vite therefore tried its local materialization route on the sparse checkout, stopping before collection. No tracked test or gameplay changes.

The [frozen fixture](https://github.com/BrandonChurch93/VR-Poker/blob/645d98779d6927ca553d59b7ac6ef5c32fe4eea6/tests/B15520/keys-deadline.test.ts) specifies five joined choices with seed 1552001, shortBrokeConfig and LOSE_H1/WIN_KEYS decks plus two stand-alone bench controls. No physical input or audio playback is measured.

[Raw ANSI](raw.log) SHA-256 a07d247905388b2d72e02989398538d334fe31dac21332fddabea63cf271f820. [Timing](timing.log) and [exit](exit.log).
