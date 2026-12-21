# Y development checks

[Y](https://github.com/BrandonChurch93/VR-Poker/commit/be61dcd31b388503a3d80c32b745618ba23bf5f3) passed typecheck and 114 tests in 11 selected unit files on 21 December 2026 UTC. Tree `50f01b38c448aaff52d2571f04426ffd458b272e`, sole parent [W](https://github.com/BrandonChurch93/VR-Poker/commit/6a079079debe33207f3134b72289507f734b856f). This receipt is separate from the clean, detached Y checkout.

| One start each | Estimate / group kill limit | Wall | Exit |
|---|---:|---:|---:|
| [Checkout and fixtures](Y-prep.log) | 90 / 180 s | 15.54 s | 0 |
| [npm run typecheck](Y-type.log) | 60 / 120 s | 9.28 s | 0 |
| [npm test, exact arguments and output](Y-unit.log) | 120 / 240 s | 46.89 s | 0 |

Each stage had its own process group and SIGKILL watchdog. Free space exceeded 5 GiB before each, including the dependency copy. The sparse checkout matched 8,686 Git blobs and included 310 manifest source paths for these fixtures. R's installed dependencies were copied without Vite caches after comparing package and lock files byte for byte. Nine direct versions matched the lock. The object-based reference copy under Y/out verified 15/15 and was selected with VRPOKER_REFERENCE_COPY.

All eight new cases passed, including both handoff directions, stream position on a simulated audio graph, overlapping pours and delayed ends. Existing pour, miss, drinks and sipdown cases also passed. The adjacent checks covered live log, places and levels, source and shipped mixer inputs, payment feedback and headset guide text. Mixer samples stayed in memory; the stock count check used temporary JSONL.

The live/mixer gain comparison covered 19 of 27 rows, widest difference 0.000 dB. Eight lacked listed LUFS, including pour.stream. This does not measure that stream's loudness or prove audible placement. No listening, headset, guest, build, visual render, full suite or gate claim.
