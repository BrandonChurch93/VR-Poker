# B16168 — AF whole-hand determinism

The stock `hand.whole` check passed all six comparisons once on clean detached [AF](https://github.com/BrandonChurch93/VR-Poker/commit/e81f0da73b5a07b8015e124b4c3e63c38ba238c3), tree `c090a69ad1d312dec61ebeb7e6fa9be58c4710d4`, sole parent `d801855e8157c25184f2fd7193deef620707de57`. This evidence commit is not the candidate tested.

The [original report](determinism.json) and [combined log](whole.log) cover seed 1987, rough 640×360, Chrome for Testing 159.0.8154.6, software WebGL. A 97-tick group and 97 single steps produced matching state (prefix `93dcd2e1ea60`). Two fresh loads produced identical 6,840-tick takes of 104,506,975 characters, SHA-256 `8b99da59ab86cd11bc2dffa08fee338ffa4be80a6e66581fc74e43d2f114b5bb`. Frame 33 alone matched frame 33 after 20, after 30–33 and on repeat (PNG prefix `43b570d8e64c`); frames 20 and 33 differed.

## Starts on December 21, 2026

| MT start | PGID | Scope | Free disk bytes | Estimate / group cutoff (s) | Elapsed (s) | Exit |
|---|---:|---|---:|---:|---:|---:|
| 03:21:54 | 4307 | [First preparation](prep.log) | 18,639,609,856 | 300 / 600 | 1.305 | 1 |
| 03:22:15 | 4636 | [Resumed preparation](prep2.log) | 18,638,737,408 | 300 / 600 | 27.281 | 0 |
| 03:22:47 | 4980 | [Stock check](whole.log) | 17,454,362,624 | 360 / 720 | 82.036 | 0 |

The first start verified the pin after a shallow blobless no-checkout clone. An explicit filtered Git fetch of the 16 object IDs via stdin returned an empty pack and a bad revision error before any checkout, install or browser. The second start exported Git tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798` by ID using git archive into a separate external out/ folder. Manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`, 15/15 SHA-256 checks on that copy, stock prepareReferences with VRPOKER_REFERENCE_COPY set explicitly, no originals checked out. The sparse inputs included 3,897 public files. Before npm ci, 17,914,671,104 bytes were free. Lock blob `311fe9aedbe1735f976057892739a223459a5644`.

All starts required at least 5 GiB free and used GNU timeout with SIGKILL at twice estimate. The final payload was `npm run -s determinism -- --preset hand.whole`; the tool took 81.194 s internally, issued a Vite deprecation warning, and left a clean tracked tree. The report's agent field is the stock default.

This checks a temporary Vite capture build with public assets served beside it, not a release folder. No standard hostcheck, live visit, whole night, additional preset, gate or further launch was made here.
