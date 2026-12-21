# B16978 | Event-driven cassette, private player experiment

**Disabled. HOLD.** This is a scheduling result, not a delivery or listening
approval. Base fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3 has no tape.load
item in the public manifest. The first commit carries the exact opt-in
B16926 engine/edge files and B16971 tape-window helper, checked against
e9ef7e98b18f586dc70437339a47d1a6954a8b16. The second adds only these tests.
No player, mixer, loader, catalog, public file or shipped caller changed.

## Result

Both hands in the actual seated controller path produced the following
sequence with the shipped list read (seed 1987, night.later). The controller
fixture extends tests/seated-tape/controller.test.ts; it runs the game loop
including purchase/delivery in the simulated shop, tracking loss, recovery,
lift and recontact, opposite hand, Stop, slide, grip and release. No direct
key commands are substituted. Stock button count and one load still apply.

| Event | Tick | Source frames at 48 kHz | Duration |
|---|---:|---|---:|
| T1 accepted Eject | 1102 | [0,19680) | 410 ms |
| T2 Play from open | 1356 | [34080,51360) | 360 ms |
| T3 measured shut | 1371 | [65760,81600) | 330 ms |

The negative control privately supplies the single full PCM buffer to the
ordinary stock load. That source starts at Play with offset zero: T3 would
arrive 65,760 frames later instead of 12,000. This is **53,760 frames
(1.120 s) late**, not a fault in the currently empty stock installation.
For PCM, Opus and MP3, the marker start is on the event itself (zero simulated
tick error). T2 and T3 overlap for 5,280 frames. No wait for T1 or T2 to end.

The timing probe is deliberately independent of delivery eligibility. SHA-256
of the private B16959 technical.json is pinned to
e5bfa0122f30965cdbfd0235de7dfb89cf740d9a62822269c2e6e937f26ba191.
It pins each input hash; decode is local and in memory. Recomputed peak
spread over the three unscaled marker views, dB (maximum allowed 3.000000):

| Retained decode | L | R | Fold | Result |
|---|---:|---:|---:|---|
| PCM | 2.806071 | 0.746036 | 2.897959 | pass |
| Opus | 2.356780 | 0.736042 | 2.595905 | pass |
| MP3 | 2.373300 | 1.305382 | 3.091352 | **fail: fold T3 dominance** |

## How to repeat

Requires private out/work/B16959-final/{technical.json,master.wav,proof.ogg,proof.mp3},
ffprobe and ffmpeg. Nothing here recreates them. From the repo root:

    node_modules/.bin/tsx --test tests/B16978/transport.mjs
    node_modules/.bin/tsc -p tests/B16978
    B16978_PRIVATE=1 node_modules/.bin/vitest run --project unit tests/B16978/controller.test.ts

For a sparse checkout use the tracked manifest only, in a fresh ignored
directory, and set B16978_LIST_ROOT=out/work/B16978-list for the last command:

    mkdir -p out/work/B16978-list
    git checkout-index --ignore-skip-worktree-bits --prefix=out/work/B16978-list/ -- public/audio/manifest.json

21 transport checks passed, both controller directions passed and the scoped
TypeScript check passed. The latter covers TS files, not JS probes. Controller
cases are opt-in so a stock unit run does not depend on private media.

## Scope and handoff

The harness drives createSound and its real player.sync with FakeAudio.
Buttons, hiss and song use test-site metadata. Each private marker is a
zero-copy stereo view into one verified decode; source offset zero in that
view is the specified master frame. Only a private projection of the log
adds these rows. The original log stays unchanged, including the unlisted
load. With no asset, there is no observer or projection. No browser,
speaker, actual XR device, rendering, encoder, service or purchase involved.

Drain complete ticks, preserve unended control windows separately from
started voices, reconcile by token, and cancel only the old gain node.
Stop before or on closure prevents T3. Stop or Eject after closure can
release both tails over 96 frames; an incoming latch is not released with
them. A late cancellation acts at the first draw available. A missed start
is never replayed; a later real settlement remains a distinct event.
Leave disposes the observer and uses the ordinary 50 ms master shutdown.
Tests also cover same-tick order, repeated Play, reload, simultaneous idle
deck action, transfer, double draws and leave/re-entry.

This is not native AudioBuffer playback. A future authorized player change
would need its own bounded region source, token-owned gain, end cleanup,
pause/clock-drift handling and native timing and mix verification. Do not
ship the test loader overrides, projection or FakeAudio graph inspection.
No changes to gain targets, limits, authorizations or the failed MP3.
