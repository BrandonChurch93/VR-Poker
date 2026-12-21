# B15351 · Y room shader check

Both stock tests passed in one invocation on 20 December 2026, 20:29:16–20:32:51 MST (exit 0, runner 212.86 s). Y `002c1c618a2938d7a835dbedce59ed511c4816b4`, tree `e14557ded20998e3c24419723ab7501f2b44746c`, was clean before and after. [Runner transcript](Y.log) omits only the terminal empty line; raw SHA-256 `ea6b9879db2cd754d48706d8bc7472e64ef59b9d189fdadf49a7a494d2360b94`.

| Tier | Compiles / links | Shader, console shader, GL errors | Wall RGB | Print slots | Picture / share / drawn | Time |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117, 84, 60 | 6 | true / 1 / 1 | 30.455 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116, 83, 59 | 6 | true / 1 / 1 | 175.755 s |

Addendum 015 §2.3 only. Unmodified test blob `2fb2084325d3d290102f5b715d45ab35b1020eef`, 320 × 180, sequential browsers. Fresh worktree; matching dependencies copied without Vite caches. No prior frozen site. New site p3286.TJMhF3: 4 files, 7,047,018 bytes, siteHash `098324f8fee8bc641eff88f1180e620768c261a0da4b7112af29fb1bc18ebc17`. Public tree `9b3d275849ff1fefce3391349e7805eee86095b0`, all 3,897 files. Verified whole external reference copy 15/15, 12 GiB free. Deprecation warning for inlineDynamicImports, not a shader error. No other suite, deployment or device result.

~~~sh
VRPOKER_REFERENCE_COPY="$(realpath ../viewer/out/work/b15278)" TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~
