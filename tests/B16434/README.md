# B16434 · check 3, frozen history

One run 2026-12-21 13:43:44–13:43:56 UTC on 4ea8ec276c2d4f29e460da96642b9f9b6853851f,
tree f9c1ffa69c1b76af07d1f8b2c2414dd625e2bca0, player blob
fdfab12e24e1337f330461bb979aa376eb7b9398. Free 13957804032 bytes vs 7516192768
required. Chromium 159.0.8154.6, native 48 kHz, limiter on. No production edits.

MEASURED: every sample peak on every tap was zero across each frozen quiet
window below, including the very first block. The new guard was tapped
while suspended, old guard disconnected, room return unchanged and connected
to both master and meter. Fresh presses on each same graph had signal.
Two verification limitations below prevent an unqualified pass.

| Case | Quiet blocks | Fresh start ms | Fresh wet peak | Fresh guard peak | Contiguous blocks from return through next snapshot |
| --- | ---: | ---: | ---: | ---: | ---: |
| Watch | 271 | 722.667 | .000757 | .016370 | 368 |
| E1.01 in release | 273 | 728 | .000849 | .029956 | 367 |
| Static to hiss | 270 | 720 | .000849 | .029956 | 364 |
| Instant press control | not quiet | 10.667 | .000757 | .001366 | 365 |
| Pause then running exit | not frozen | 720 | .000849 | .029956 | 364 |

All frozen old sources stopped at exit and disconnected then. Effects and
their feed read unity at early snapshot. Instant watch was requested 8 ms
after return; the ordinary later press also worked (.022761 guard peak).
Pause-only control resumed E1.01 (.544386 guard), left running with stop
target +50 ms and no immediate disconnect, retained original nodes and
showed residual wet .009895 and guard .000516 on return. All five
suspensions held the audio clock steady for the 90 ms wall wait.

## Limits

- E1.01 lacked frame 50432 immediately before resume frame 50560.
  Full-case continuous is false there. No interpolation. All five cases
  cover every block starting at round(beforeSit.at × rate) in steps of 128
  through last exclusive, including all fresh inputs.
- The composite livePath flag is false on swaps. The observer picks the
  first master AudioWorkletNode in insertion order. After removing the
  original limiter that is the zero-output meter, not the replacement
  limiter. Thus changedLimiter is not reliable either. The meter does
  read the actual new 4x WaveShaper via player.guard and reports its
  output, not the old node. STATED in src/sound/player.ts makeShaper:
  connect to audio.destination unconditionally before returning. UNKNOWN
  as a separate recorded edge: the composite predicate short-circuited.
  A strict independent live-path check needs a corrected observer.

## Reproduction

With locked dependencies and a fresh empty output directory, run
`node tests/B16434/native.mjs <output-directory>` from checkout root.
The runner bundles actual production player, visibility and watch modules,
drives visibility directly, predecodes six shipped Opus files into a loader
adapter, and adds only parallel zero-output taps. Loopback, headless muted,
no hardware/listening claim. Same scenarios as a8ce8987 plus instant input.
Each raw/*.json.gz is one JSON object. blocks rows hold first frame then
absolute sample peaks across channels in taps order. Times are context
seconds. The graph fields describe successful native calls. No audio stored.
No deployment or paid usage (0/0).
