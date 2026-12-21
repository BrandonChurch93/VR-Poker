# B15343 · X room shader check

Both stock tests passed in one invocation on 20 December 2026, 20:25:19–20:28:56 MST (exit 0, runner 215.16 s). X `39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb`, tree `b43211cc19dd5d9dfa30b6544a0f7c2d03e57933`, was clean before and after. [Runner transcript](X.log) omits only the terminal empty line; raw SHA-256 `d1dfb090b928e32e4c7bc036f166dd480dbc987ea1ddc39cd75e32a22f32ff09`.

| Tier | Compiles / links | Shader, console shader, GL errors | Wall RGB | Print slots | Picture / share / drawn | Time |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117, 84, 60 | 6 | true / 1 / 1 | 30.850 s |
| Film | 216 / 108 | 0 / 0 / 0 | 116, 83, 59 | 6 | true / 1 / 1 | 177.613 s |

Addendum 015 §2.3 only. Original test blob `2fb2084325d3d290102f5b715d45ab35b1020eef`, 320 × 180, sequential browsers. No prior frozen site. Newly built site p2441.l8zFq7: 4 files, 7,045,940 bytes, siteHash `2de2efec216f1b3192534525fa40e1a3624df2537ab9d39039573e7ce47e1746`. Public tree `9b3d275849ff1fefce3391349e7805eee86095b0`, all 3,897 files. Existing dependencies matched package and lock. Verified whole reference copy 15/15, 13 GiB free. Deprecation warning for inlineDynamicImports, not a shader error. No other suite, deployment or device result.

~~~sh
VRPOKER_REFERENCE_COPY="$PWD/out/work/b15278" TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~
