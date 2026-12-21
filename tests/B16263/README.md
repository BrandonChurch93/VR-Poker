# B16263 — room shader verification

Both stock WebGL2 checks passed on `bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd` (tree `1904ed23c3fde09c46b6f860d1833220b23519f3`, sole parent `d74a3f10bc02ed780de90fa1eb8cd9e8fa3f7580`). The working tree was clean before and after the test. The directory name in the logs is the reused local clone, not the tested commit. The evidence files were added only after the run.

| Tier | Compiled | Linked | Shader / console shader / GL errors | Wall RGB | Elapsed |
| --- | ---: | ---: | --- | --- | ---: |
| Rough | 142 | 71 | 0 / 0 / 0 | 117, 84, 60 | 31.030 s |
| Film | 216 | 108 | 0 / 0 / 0 | 116, 83, 59 | 177.797 s |

Each tier reported six active print slots and a developed photo for `night.later`: `print_1`, `made.1`, picture true, share 1, drawn 1. Vitest reported one file and two tests passed in 215.67 seconds. The build emitted a deprecation warning for inlineDynamicImports, not a shader error. This verifies the programs drawn by the stock suite only, not the whole game, headset performance or a visual approval.

## Receipt

On December 21, 2026 (Mountain Time; raw logs UTC), both starts exited 0 with no overrun. GNU timeout applied a group KILL at twice each estimate. Each free-space check exceeded 5,368,709,120 bytes. No earlier candidate was tested in this run.

| Start | MT interval | Estimate / hard stop | Free bytes at entry |
| --- | --- | --- | ---: |
| Setup | 04:12:53.891–04:13:00.530 | 180 / 360 s | 17,390,116,864 |
| Shader suite | 04:13:05.133–04:16:43.871 | 360 / 720 s | 17,282,252,800 before test |

The fetched commit, tree and parent were pinned before checkout. The copy in ignored out/work was verified first against all 16 Git blob IDs in tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798` and all 15 SHA-256 entries in manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`. No original reference was checked out. The package and lockfile Git IDs were unchanged; the existing pinned installation was reused. The setup log includes dependency versions, copy IDs, source hashes, and the Chromium path.

```sh
git fetch --no-tags --depth=2 --filter=blob:none origin refs/heads/lead/join-b16262
export VRPOKER_REFERENCE_COPY="$PWD/out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798"
git switch -c agent/b16263-proof bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd
git sparse-checkout set --no-cone '/*' '!/*/' /config/ /src/ /tools/ /parts/ /public/ /script/ /scripts/ /tests/ /sound/ /audio/FORMAT.json '/audio/**/*.json' /audio/LEDGER.csv /pipeline/blender/ /pipeline/heads/vince/presets.json '/pipeline/**/*.ts' '/pipeline/**/*.mjs' '/pipeline/**/*.mts' /kit/
npm ls --depth=0
npm test -- tests/room.shaders.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose
```

No active renderer was detected before the single-worker launch. The unmodified test blob was `2fb2084325d3d290102f5b715d45ab35b1020eef` with SHA-256 `8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a` before and after execution. The internal 180 s rough and 360 s film deadlines, assertions and thresholds were unchanged.

Original stdout/stderr logs, including terminal control sequences, SHA-256:

```text
9679240c053d969568f2e37331bd779cd4f90027f2e522d987bfa657363cf1a6  16263-setup.log
30e4dc48ace5b7d90b14acd691844598c75f7202ce07a48601b05c2ec05750f8  16263-shaders.log
```
