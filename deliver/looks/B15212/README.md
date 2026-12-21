# VR Poker · T4 capture check · Dec 20, 2026

MEASURED: One managed Tesla T4 rendered 17 game frames at 1280×720 on clean O `51cc0f74089e92aee776461e6fcd7aab741c9f4b`. All three men reported built assets on every frame. The actual WebGL2 canvas reported `ANGLE (NVIDIA Corporation, Tesla T4/PCIe/SSE2, OpenGL ES 3.2)` in Chromium 156.0.8078.159, Three.js r185. No context loss, GL errors or page errors were recorded.

The first seated frame passed before the film run: 84 calls, 179,144 triangles, nonblank readback and verified JPEG. The rough view shows broken dark lines along the smoke. The film deal pair shows Sal moving his hand and cards spreading across the felt in 11 frame intervals (0.367 s of game time). The pot view shows face-up cards and money in the center. These are independent seeded game presets, not evidence of an uninterrupted hand, a correct payout or tested controls. Physical Quest performance, comfort and tracking are UNKNOWN.

## Capture timings

Across film deal frames 24–35, synchronized draw averaged 243.27 ms (median 204.60, range 169.90–655.60). Full RGBA readback averaged 5.01 ms, canvas JPEG export 21.72 ms. The first draw of each tier was much slower. These are offline frame costs, not live FPS or a measured speedup over software.

| Preset | Frame | Tier | Take setup ms | Draw ms | Read ms | JPEG ms |
|---|---:|---|---:|---:|---:|---:|
| night.first | 0 | rough | 1,721 | 14,067.9 | 6.6 | 31.6 |
| hand.ante | 18 | film | 1,600 | 18,338.2 | 5.1 | 24.9 |
| hand.deal | 24 | film | 3,621 | 655.6 | 5.1 | 22.4 |
| hand.deal | 35 | film | same take | 169.9 | 5.2 | 21.5 |
| hand.before-draw | 12 | film | 3,143 | 494.4 | 5.0 | 21.7 |
| hand.draw | 12 | film | 4,015 | 698.6 | 5.2 | 22.3 |
| hand.pot | 12 | film | 5,565 | 629.0 | 5.1 | 23.4 |

Setup covers makeTake and loadTake, excluding page load and tier change. Draw covers vrPoker.frame, including the game's one-pixel sync and gl.finish. Read measures an additional full readPixels; JPEG includes canvas export to a data URL at quality 0.94. No transfer or checkpoint time is included in those columns. Capture ready at 6.227 s; first JPEG validated at 22.112 s; function reached its final checkpoint at 80.054 s, excluding image build, scheduling and final write. One page, two CPU cores requested, 8192 MiB, seed 1987, one sample rough and 16 film.

## Run record

The clean embedded build preserved both tiers; the play-only build would omit film assets. The private job served only that static build on loopback. This used the game's capture API, not the stock still CLI. No site or persistent service was deployed.

- Managed app: `ap-xtFv0pDQKlq7DJUrswI6az`; call: `fc-01MAB6NNVQKNQ2DNR61HRVSG09`.
- Volume: `vr-poker-b15212`; committed paths: `/B15212/result.json`, `/B15212/checkpoint.json`, `/B15212/run.log` and the seven JPEG paths below. Stored outputs persist and may incur storage charges.
- The managed wait entrypoint retrieved the files by call ID. Local byte counts and SHA-256 matched the remote manifest. Raw timings: `result.json`, SHA-256 `1468fff27f87ae0cd2bce5b5bb253d37a1c0e990fa189b8d08d52e989a6fc60d`.

| Volume path | Bytes | SHA-256 |
|---|---:|---|
| /B15212/seated.jpg | 290277 | `200090144e60b7529bf699d15c396bf63f3e45a8356f3b142631dd06982c84f7` |
| /B15212/ante.jpg | 267624 | `b7424d0d5156c16f449113c389bef290084bfae9c76c1373fd2d132bff60d303` |
| /B15212/deal-start.jpg | 267900 | `c90324d67eaf8f690591f77617c9f213e0b8bcf3776612aa7cc3387eabab5946` |
| /B15212/deal-end.jpg | 269118 | `76eb0b5f9c21674108ccaa663b12798a63c58433e42216b8e5e6cd83eaa915d6` |
| /B15212/decision.jpg | 274945 | `5a56a3f9fdcbce15089219bb400249f46b502b88426ac1e0c8679eae3a95f8ad` |
| /B15212/draw.jpg | 276896 | `f7a9f09f757bc63da9616fd8840e0cce3c9b96c0a832be97daa31e3509dc65f6` |
| /B15212/pot.jpg | 271465 | `2ad7bc9ecacfedd45110f6f8255d68efb1a204d26398c9a1ec47d456482930d1` |
