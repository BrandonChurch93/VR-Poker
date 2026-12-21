# B16165 · AF core grips and throw repeatability

MEASURED: 17/17 core grips and 10/10 phase0.throw comparisons passed on detached e81f0da73b5a07b8015e124b4c3e63c38ba238c3, tree c090a69ad1d312dec61ebeb7e6fa9be58c4710d4, sole parent d801855e8157c25184f2fd7193deef620707de57. The two 240-tick takes matched byte for byte. The grouped and single-step 97-tick states agreed. In rough and preview separately at 640×360, frame 33 matched its fresh draw after frame 20, at the end of frames 30–33 and on repeat. Frame 20 differed from frame 33 on both tiers.

| Dec 21, 2026 MT | PGID | Serial start | Free bytes | Estimate / kill s | Wall s | Exit |
|---|---:|---|---:|---:|---:|---:|
| 03:21:44–03:22:06 | 1965 | Sparse checkout and npm ci --no-audit --no-fund | 18,548,752,384; 17,907,736,576 before install | 180 / 360 | 22.559 | 0 |
| 03:22:08–03:22:19 | 2181 | npm run hands | 17,447,436,288 | 60 / 120 | 10.638 | 0 |
| 03:22:22–03:23:17 | 2314 | npm run determinism -- --full | 17,435,455,488 | 120 / 240 | 54.723 | 0 |

Three starts, no retries. Each ran in a separate timeout group with SIGKILL at twice the estimate. Before each test: exact HEAD, clean git status, 15 SHA-256 checks on the external copy selected by VRPOKER_REFERENCE_COPY, and at least 5 GiB available. Reference files came from Git object IDs into external out/; the originals were never checked out. The sparse setup log omits shell startup environment and author metadata. Test logs use UTC. The unchanged JSON uses the stock agent label and records the clean short SHA. Vite warned that inlineDynamicImports is deprecated.

The stock seed 1987 here belongs to the throw scene only. No night, hand.whole, headset, visual acceptance or full suite is claimed.
