# B16910 — Vince, mechanics only

Based on B16893 (`27fbd0d7`), reading B16890 at `182f8df9`.
This is a bench, not a runtime integration or an approval. Every diagnostic
has `active: false`; there is no admission argument, source, sound row, file
request, or call to the player. Use one observer for one action from its
first tick. It stores only its private trace state, not data on the world.
The fixture, not the observer, advances ticks and calls the real stepDrinks.

## F1.28 — no supported click at the measured edge

In the clean seated idle fixture (seed 2, start 200), bodyActClock and
gesturesAt agree at +33 after settling. The idle transition ending at +8
does not end rest. On that edge, the built toothpick relative to its parent
moved **0 mm** on rough and film, both smooth and stepped. The reader checks
the visible seated node and its bite channel, not the puppet's rotating
mouthThing or an own.toothpick anchor moving with the head. Later in the
window there is nonzero local motion (maximum tick deltas, rough stepped /
smooth: 0.3493 / 0.1089 mm; film: 0.3111 / 0.1130 mm). This is not proof
of a tap against teeth. Never backfill from it. No claim about every idle
in a night; the trace fails closed without the exact edge and motion.
One future intact cluster would be one cue, not one per tap or roll.

## F1.30 — one prospective piece, three clip variants

Ticks relative to uninterrupted sip start at 60 Hz, four ticks per body step:

| Drawn landmark | Step | Tick | Interpretation |
| --- | ---: | ---: | --- |
| Grab | 12 | 48 | Glass still at rest |
| First carried | 13 | 52 | Not an onset |
| Top | 23 | 92 | Only prospective start, snapshot finite Vince.headDrawn.mouth |
| Lowers | 28 | 112 | Last high step, F1.30 face onset; swallow within piece |
| First descending | 29 | 116 | No additional trigger |
| Back | 39 | 156 | No longer carried; leave glass.down_felt alone |

Treat the interval as [92,156): 64 ticks (1.0667 s) maximum, with the
swallow 20 ticks (333.33 ms) after contact. The proposal's three seconds
are not three seconds of playback. Do not use gesturesAt alone for onset:
it would miss the first 20 ticks. Neither is the fill decrement an onset:
stepDrinks stamps manSip at +102 / +108 / +102 for clips 1 / 2 / 3
(51 / 54 / 51 steps). A stale same-start stamp at top, an empty vessel,
or no matching stamp by lowers is not accepted. In particular an action
started over a cut can still show arm motion but stepDrinks skips it.
The drawn hand can carry an earlier sip home after the action changes.
Neither case qualifies.

The native test parses the released GLBs, seats and draws the joined model,
and reconstructs the glass with the same right hold and salSipGlassPose as
table/draw.ts. Across steps 13–38 the maximum center difference from
carriedGlassOf is 0.1084 mm rough and 1.9286 mm film (rounded up) on
each clip. This tests pose and carry, not pixel visibility, lip collision,
occlusion or headset playback. A future live join would need a foreground,
actually drawn frame, uninterrupted seat and same action, and the authentic
listed effect already admitted and ready on that edge. A delayed load, seek,
missing tick, repeated frame or returning tab cannot justify a fresh start.
Unknown future speech cannot be guaranteed absent: veto known bookings
inside the piece and interrupt immediately for a new line, hit, siren,
lost prop or seat. No audio duration, codec onset or audibility was tested.

## Reproduction

From a checkout with dependencies and public assets:

    node_modules/.bin/vitest run tests/B16910
    node_modules/.bin/tsc --ignoreConfig --noEmit --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --strict --resolveJsonModule --types node,vite/client src/scenes/sal/puppet/system.ts tests/B16910/*.ts

For a sparse checkout the native test also accepts B16910_ROOT pointing
to a detached tree containing public/assets/men/vince-{head,body}.{film,rough}.glb.
