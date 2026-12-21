# B15362 · Z room shader check

Both stock tests passed in one invocation on 20 December 2026, 20:33:22–20:36:57 MST (exit 0, runner 212.40 s). Z `5a9c9c423abbccf161af9fd7eac26e97108ce085`, tree `d75e5069eabcabb79580340ec53f14f05f52e8bf`, was clean before and after. [Runner transcript](Z.log) omits only the terminal empty line; raw SHA-256 `a1465ee43c0048fcfedc3a599c96eb9a14f65979b1e459b490052740ce2eb28d`.

| Tier | Compiles / links | Shader, console shader, GL errors | Wall RGB | Print slots | Picture / share / drawn | Time |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117, 84, 60 | 6 | true / 1 / 1 | 29.925 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116, 83, 59 | 6 | true / 1 / 1 | 175.208 s |

Addendum 015 §2.3 only. Unmodified test blob `2fb2084325d3d290102f5b715d45ab35b1020eef`, 320 × 180, sequential browsers. Fresh worktree; matching dependencies copied without Vite caches. No prior frozen site. New site p4384.IOinew: 4 files, 7,047,117 bytes, siteHash `9d32a1d261084b0d0a0f878444ecbc1251f83addea956087ae029f81b24c33d3`. Public tree `9b3d275849ff1fefce3391349e7805eee86095b0`, all 3,897 files. Verified whole external reference copy 15/15, 11 GiB free. Deprecation warning for inlineDynamicImports, not a shader error. No other suite, deployment or device result.

~~~sh
VRPOKER_REFERENCE_COPY="$(realpath ../viewer/out/work/b15278)" TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~
