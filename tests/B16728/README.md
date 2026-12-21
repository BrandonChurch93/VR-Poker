# Native source handoffs and static controls

Both observations are red, not a passing B16705 rerun. Base a486b65f552e69bb93aa6890684c866f63e383f2. No production or existing test edits. Browser reports Chrome 156; one real 48 kHz AudioContext per run. No headset, visitor session, hearing check, recording, compact pack, or offline mixer. The loose files and production manifest are local; SHA-256 and requests appear at the start of the logs.

From the root with the locked dependencies, start `node tests/B16728/serve.mjs` for the first observation or append `fixed` for the second. Open the printed loopback URL and click once. The report goes to stdout. Entry points are bundled in memory. The production loader chooses Opus normally; in the MP3 arm only, the harness declines the first probe **after successful native decode**. MP3 decoding itself is native. Neither arm simulates a browser incapable of decoding Opus.

## Handoffs

Tested af6e52641454ff2216964c234bb32cb263facce2, report native.log. Fixture positions and event cadence are imposed, not a player trajectory. stepPour receives synthetic held bottles and pourTick marks. Extinguisher commands use the production sound log writer, not purchases or the shop. Only this loop is passed to player.sync. Active plateaus are held for at least 450 ms on the live audio clock, not a real-time simulation of four ticks. Each arm uses one player. The meters sum squares only at the effects bus and master before the output guard, not at the speakers.

All four arms had PLAY, SET, STOP, PLAY, STOP, two starts total, one continuing native loop through SET, two ends and no duplicate start. Each old panner stayed at +0.57 or −0.51 m after the object moved across the listener. The restart was inside the first 50 ms fade. At 1.0–1.3 s after final STOP the effects bus RMS was zero and master RMS below 1e-8. Limiter on. This does not prove a click-free transition.

Directional energy share = (right − left)/(right + left) on squared samples. 18/20 windows met the direction checks. Both failed windows: pour.stream after the new owner moved to +0.57 m. Despite correct panner coordinates, Opus dry/master shares were −0.192722/−0.172840 and induced MP3 −0.221841/−0.201726.

## Independent fixed position

Tested cd0dcfb46ceef50e26dfa5a2768c65851fa17d99, report fixed.log. There is only one PLAY, no movement and no SET. Windows use the same 78 full 128-frame blocks, aligned to scheduled source onset plus the 0.5 s loop start. HRTF, inverse, reference distance and rolloff 1, two channels clamped-max, speakers. The columns below are energy shares, not positions or loudness measurements.

| Codec | Target source frames, end exclusive | Decoded | Dry left | Dry centre | Dry right | Master right |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Opus | 97600–107584 | −.4527 | −.8255 | −.5772 | −.1927 | −.1728 |
| MP3 induced | 97728–107712 | −.4745 | −.8312 | −.5948 | −.2212 | −.2012 |

Only the right-hand target direction failed in each codec. Earlier and later right-hand controls were right-heavy. Changing static position shifted energy in the expected direction but did not overcome this passage's left bias. A handoff is not necessary to reproduce the failure. Channel energy does not determine perceived direction on its own.

## Bounds

Setup 90/180 s, 256 MiB projected, 2.609 s actual. Detached 15/15, manifest SHA-256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83. Handoffs 180/360 s, 512 MiB, 24.904 s. Static 120/240 s, 512 MiB. Each had over 15 GiB free. See the raw logs for process exits separately from browser reports.

The static browser reported all six arms and both failed assertions, and its result POST was received. The server did not exit after reporting. The outer timeout returned 124 after 238.201 s (238 s plus 2 s kill allowance). No retry. This is a process timeout as well as a red direction check.
