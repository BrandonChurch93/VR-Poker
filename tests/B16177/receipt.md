# B16177 — AG type, shader and contact checks

Tested [AG](https://github.com/BrandonChurch93/VR-Poker/commit/05715a6692cdd1bdd87539dad0bbc3156bfc9887), tree 50ffd7563bc808ea76a05ad76a4a5c136582f5a8, sole parent fffec78379fea5477cce471036f6b5d3d8c29512. Clean tracked tree before and after. This record was added afterward on an evidence-only branch.

1. Sparse prep: exit 0, 3.027 s wall (90/180 s estimate/limit), 12,906,627,072 bytes free. Verified revision, tree, parent and all six test paths; package and lock unchanged, installed dependencies reused. All 15 exported copies matched their manifest. Both checks used VRPOKER_REFERENCE_COPY pointing to the exported set.
2. [Stock npm run typecheck](types.log): exit 0, 9.315 s wall (30/60 s), 12,595,171,328 bytes free.
3. [Serial Vitest](check.log): exit 0, 240.481 s wall (420/840 s), 12,595,130,368 bytes free. Six unchanged files passed, 54/54 tests, zero skipped. No retries. The command is in the log; the workspace path is replaced by <repo>. One build-option deprecation warning, not a shader failure.

| Room tier | Compiled | Linked | Shader / console shader / GL errors | Wall RGB | Print slots / developed and drawn |
| --- | ---: | ---: | --- | --- | --- |
| Rough | 142 | 71 | 0 / 0 / 0 | 117, 84, 60 | 6 / 1 |
| Film | 216 | 108 | 0 / 0 / 0 | 116, 83, 59 | 6 / 1 |

Two room checks plus six B16173 contact, five wet-glass, four repeated-touch, 28 paid-flight and nine tracking-return tests. The contact fixture used table releases for wet and dry glass at tick 316, wrist samples for crown contact and explicit negative controls for seat fallback. These checks cover engine events and software-rendered WebGL2, not human hearing, a hardware headset, deployed bytes or complete gameplay.
