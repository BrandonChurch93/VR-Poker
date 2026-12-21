# B16324 — three voices in Chromium

On B16320 046997a4676188e5d3a6ac71ede749528652ee55 (tree 501296b9643e0049bd621eb739bfb867b371495f), all 376 observed active world states passed the exact built head's mouth coordinates to the real HRTF PannerNode. These are last XYZ commands per sync, not 376 independent poses. The unchanged three play rows were first seen on the step after their logged tick. At each start the player writes twice. Actual node lifetime follows browser time rather than the caption end.

|Actor|World states with writes|Max mouth motion / head center travel (mm)|Max head / listener turn (degrees)|Fixed-row max error (mm)|Native reads within 0.001 mm|
|---|---|---|---|---|---|
|Vince|2398–2511|151.59 / 95.91|48.47 / 8.86|154.79|113/114|
|Donnie|2523–2661|98.54 / 80.36|49.34 / 54.92|140.58|137/139|
|Sal|2673–2795|128.49 / 123.68|21.23 / 18.85|112.30|123/123|

Readback was taken before the next sync. All 372 reads after the audio clock advanced matched within one micron. At 2448, 2571, 2586 and 2726 the deadline had already arrived (readTime = now); the first three read back different values, worst 3.45 mm. No samples excluded. This measures node controls, not audible spatial accuracy. Chromium output muted. The player reports three starts, no skipped or late rows, one held by peak, limiter late after resume; playing is sync-driven and still 1 after the final tick, but all three native ended callbacks fired.

The freshly stepped opening follows tools/phase7take.mjs call-through/ranks through T2795. Every step from T2078 matched the [B16025 R recording](https://github.com/BrandonChurch93/VR-Poker/blob/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025/preview01.wholehand.take.json.gz) in listener head, serialized men and selected sound events. No replay substitute for the live head getter. Only these three lines were fed to createPlayer with their shipped Opus decoded by the native 48 kHz AudioContext, no other events or background mix. The stills separately use the actual recorded prefix in createStage, stock rough named views without captions at f203,281,348. Built bodies and heads on all three, no missing requests or logged errors. The Sal view trims the crown.

See evidence/audio.json for R digest, timings, UI changes, exact events, native starts and stats; evidence/ticks.json for unrounded per-sync observations; evidence/stage.json for frame, mesh jaws, assets and configuration. Setup #1 20.93s (90/180); proof #2 43.45s (180/360); no third start. Logs preserve the checks. To reproduce after the project gates on this product plus tests/B16324, Node 20.20.2, pinned dependencies and Chromium 1255, full public assets: run `node tests/B16324/run.mjs /path/to/uncompressed/R.json out/work/new-result`. Real clock scheduling and readback counts can vary.
