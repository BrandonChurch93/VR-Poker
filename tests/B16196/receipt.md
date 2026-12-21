# B16196 · Integrated rocket placement and support

MEASURED on clean detached [AI](https://github.com/BrandonChurch93/VR-Poker/commit/04558ed03a54a82bb3687d14c869b74be0e0c641), tree 102dab14859aff35d4e47778cfc1f4b4ae4134a2, sole parent 59926ae2a318e45a92638681183ca147d4c756c3. Stock typecheck exited 0. Seven selected unit files passed 159/159 with one worker: takeoff 71, bottle ignition 17, rocket mounting 50, clock guard 2, stack return 13, launch sound location 5 and mounted wake 1. Left and right each launched only bought.1 at tick 2611, with bought.2 as spare. These are simulation and event checks, not listening, headset or full-suite evidence.

| Dec 21, 2026 MT | Start | PGID | Free bytes | Estimate / kill s | Wall s | Exit |
|---|---|---:|---:|---:|---:|---:|
| 03:32:13 | [Sparse setup](prep.log) | 9492 | 15,617,019,904 | 120 / 240 | 8.535 | 0 |
| 03:32:23 | [npm run typecheck](types.log) | 9681 | 14,808,903,680 | 40 / 80 | 9.930 | 0 |
| 03:32:36 | [Serial Vitest group](tests.log) | 9801 | 14,808,903,680 | 180 / 360 | 38.858 | 0 |

The setup used lock-matched dependencies and checked both existing sound indexes against these SHA-256 pins, without regenerating either:

- PLAYED.md: `91dcd0f93c385cc6b4c863db84bee4b369457a74c6b4a1fa2c26ebf6ed53e380`
- PLAYED-SHOP-MUSIC.md: `b831ea03befaa5c30ee14971026bee15b694c85bcd840fcdad1189f34390e8c1`

Each group ran once with a separate hard timeout. Before each check: clean HEAD, 15/15 external reference hashes and at least 5 GiB available. Logs use UTC. Published logs omit ANSI sequences and trailing blanks and replace the checkout path with `<checkout>`. Original test log SHA-256: `347793384d3ddb0136fed512f99f1e0957a93879dfbb08866d74c3b21e6b4718`. SHA256SUMS covers the published files.
