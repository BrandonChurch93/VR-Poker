# B16004 · Master fades and play manifest

One unchanged two-file unit invocation passed 10/10 on [detached Q](https://github.com/BrandonChurch93/VR-Poker/commit/38f3f0079e3f834d7da943bcdeb6d644fd063203), tree d3c09f969ecb2869e9b3ce3837b3b3a7ad509a8f. [Console and supervision](unit.txt) SHA-256 e673b6ac5e7effc5f43cb1d2da3502188fee7478035b0a7aefc743d481174820. This evidence child was not the tested revision.

    node_modules/.bin/vitest run --project unit tests/livesound.fadestart.test.ts tests/page.player-audio.test.ts --maxWorkers=1 --retry=0 --no-cache

- [Master](https://github.com/BrandonChurch93/VR-Poker/blob/38f3f0079e3f834d7da943bcdeb6d644fd063203/tests/livesound.fadestart.test.ts): 4 passed, 127 ms. Actual createPlayer, no clips, graph stub, guard off. Stand-up from steady or opening gain with and without cancelAndHoldAtTime. SHA-256 ade20c6a1eaea2404d5e64fd07eef9a4207671deddb5babe07af6bbf4cd8d95b.
- [Release manifest](https://github.com/BrandonChurch93/VR-Poker/blob/38f3f0079e3f834d7da943bcdeb6d644fd063203/tests/page.player-audio.test.ts): 6 passed, 512 ms. Temporary hardlinked manifests, both probe paths, timings and shipped audio filenames including a missing-sidecar control; unknown fields retained, four malformed cases refused. SHA-256 27eb45ac536a51e92be79d624ab6f5f1487868d4a7cffdc1c139c569626dbeae.

No hostcheck CLI, build, night, audio decode, device playback, visibility event, browser, cash position or deployment tested. No retry. Q and P share player.ts blob 4a8bf2f7a029037acc8ed905cb3deaf628f4e57c, not the same tree. This does not certify P.

## Isolation

Dec 21 2026 UTC 08:57:25–08:57:29, 3.775 s wall, exit 0, Vitest 1.50 s. Dedicated process group 29042, 15 s estimate / 30 s SIGKILL cap, group gone on exit. Disk free 10463006720 → 10462998528 bytes, minimum 5368709120. Available memory 7561973760 bytes, load 0.90 / 0.39 / 0.25, Node old space limit 1536 MiB, no concurrent named node, vitest, chrome, ffmpeg or blender seen. Clean Git status before and after.

Sparse prep group 28857, 12.001 s wall, 60/120 s limits, over 5 GiB free. No protected checkout. Independent external copy under out/work/B16004 from the prior Git archive copy, verified 15/15 plus manifest identity. VRPOKER_REFERENCE_COPY explicit. No install. Independent permission-preserving checksum-verified dependency copy excluding .vite caches. Node 20.20.2, all nine direct versions matched lock and declarations, package-lock SHA-256 9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098.
