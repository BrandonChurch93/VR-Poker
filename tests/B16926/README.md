# B16926 | Private deck timing, no audio activation

Run from repo root with installed dependencies:

    node_modules/.bin/tsx tests/B16926/edges.ts
    node_modules/.bin/tsc -p tests/B16926

After shop init, before input, call `shop.engine().recordDeckCues()` once. This returns
the readonly buffer for a private offline recording. Pass the result to
`deckWindows(edges)` from `src/shop/deck-cues.ts` once at end. No changes to SoundEvent,
saved memory, source assets, gain, RNG, mixing, door, transport or stock activation.
No generic click recognition. A kind-only request with no physical identity is insufficient.

Alternative for a private streaming consumer, after each complete shop sync:

    const edges = engine.drainDeckCues();
    if (edges.length) {
      const batch = deckWindows(edges, carry);
      // Retire closed tokens first. Start only NEW unended tokens, if ready and current.
      // Diff by token against previous carry, not array position or active audio nodes.
      carry = batch.filter(w => w.endTick === null);
    }

Keep carry per capture, initially empty. Never rearm a consumed, expired or missing
voice on a later drain; keep its timing token even if no voice exists. Each window
is one shot at startTick, cut at min(natural end, endTick if non-null). Ignore stale
starts on skipped draws. An edge arriving with its own cancellation cannot start live.
T2 and T3 can overlap within the same reseat. Eject release T1 is cut by Play, not by
the outgoing music stop. No second T1 at Play. A physical settle requires positive
initial opening, the same hinge and a zero share exactly 15 ticks later. Nonmoving
same-tick reversals retain the stock request but create no imaginary impact.

Use source (thing UID), at (copied position) and original world.sound.events[rowIndex].
T1 references its button, T2/T3 their one load request; T3 samples the deck position
again on settlement. Do not also play the composite in this separate interpretation.
Buttons, song and hiss stay stock. This is timing evidence, not the authored spaced master.
Stop all owned voices, clear carry and call engine.disposeDeckCues() on teardown,
seek, restore or engine replacement. Restore detaches observation. Reattach explicitly.

Tests use delivered boomboxes, real wrist-to-tip offsets and keysPressed plus engine
actions, step and sync. They replay the tick schedule in tests/B16883, not the original
desktop recording or an audible playback. No assets, service calls or browser required.
