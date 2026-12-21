# AA room shaders — both tiers passed

One stock browser-file run on [AA](https://github.com/BrandonChurch93/VR-Poker/commit/38b065a970f7f1f2a908da40ab3e6cd4b804015d) on 21 Dec 2026, tree `36da0f28c816cb65581df3c699bbafd348f63392`, sole parent `39684bab3ef9e4507860bd92180105c96fece8f8`. Source was the same clean, detached checkout as [B16129](../B16129/README.md), not its evidence commit. All 8,690 checked-out Git blobs and 15 external references reverified before launch.

| Tier | Compiled | Linked | Wall RGB | Duration |
| --- | ---: | ---: | --- | ---: |
| rough | 142 | 71 | 117, 84, 60 | 31.892 s |
| film | 216 | 108 | 116, 83, 59 | 180.026 s |

Both reported zero shader, console-shader and GL errors. Each had six print slots and one developed print_1 (picture true, share 1, drawn 1). A bundler deprecation warning about inlineDynamicImports remains in the [unaltered log](shader.txt), SHA-256 `48fdd30a77744ca61fa681d868b25786a441e55c261325d0665c120837cacbae`.

Command: `npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose`. No changed timeouts, parallel render, snapshot update or retry. Software WebGL2 only, not hardware or headset validation.

Started 10:03:55.958 UTC, process group 3189. Estimate 240 s, group SIGKILL deadline 480 s. Free 10,656,808,960 bytes initially and 10,475,466,752 bytes sampled minimum. External wall 221.201 s; exit 0, clean at finish. This is not a full browser suite or a package check.
