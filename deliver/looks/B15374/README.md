# B15374 · AA room shader check

Both stock tests passed in one invocation on 20 December 2026, 20:38:02–20:41:41 MST (exit 0, runner 216.66 s). AA `07f220cea07dc2136fb13d8bb90f7c05d52e7718`, tree `29cef47b8e8cccb4b92c3454cac92ef1de6abac2`, was clean before and after. [Runner transcript](AA.log) omits only the terminal empty line; raw SHA-256 `a2c5add7de4f3a13cabb03430a5355ec7fd29529adb4915db2a1eee941ab3ac9`.

| Tier | Compiles / links | Shader, console shader, GL errors | Wall RGB | Print slots | Picture / share / drawn | Time |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117, 84, 60 | 6 | true / 1 / 1 | 30.248 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116, 83, 59 | 6 | true / 1 / 1 | 179.627 s |

Addendum 015 §2.3 only. Unmodified test blob `2fb2084325d3d290102f5b715d45ab35b1020eef`, 320 × 180, sequential browsers. Fresh worktree; matching dependencies copied without Vite caches. No prior frozen site. New site p5858.ER1vdo: 4 files, 7,047,143 bytes, siteHash `e5b2d8c96fc2cb5136d00536772d604c1dbfe660e83fd6e6e2d14cf8c8a37e5e`. Public tree `9b3d275849ff1fefce3391349e7805eee86095b0`, all 3,897 files. Verified whole external reference copy 15/15, 10 GiB free. Deprecation warning for inlineDynamicImports, not a shader error. No other suite, deployment or device result.

~~~sh
VRPOKER_REFERENCE_COPY="$(realpath ../viewer/out/work/b15278)" TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~
