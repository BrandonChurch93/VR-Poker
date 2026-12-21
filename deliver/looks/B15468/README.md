# AF · Stock room shader check

Clean 8c0f9aebf34931224f45c88b812848aa4442d165, tree fee2de05832d371e1e3254080fbba82a96d37bea. Public tree 9b3d275849ff1fefce3391349e7805eee86095b0, stock tests/room.shaders.test.ts blob 2fb2084325d3d290102f5b715d45ab35b1020eef. References excluded from checkout, matching subtree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, [external checks 15/15](refs.log).

20 Dec 2026 MT. No active browsers or prior AF shader starts at 21:13:12. One invocation, job 78658, 21:13:18–21:16:57, 290 s estimate and 580 s cap. [Verbose transcript](shader.log): exit 0, 2/2 tests in 216.54 s. The inlineDynamicImports warning remains. Free KiB 6,953,588 before, 6,910,640 lowest observed during, 6,939,780 at exit. Source clean before and after.

~~~sh
VRPOKER_REFERENCE_COPY=/home/user/workspace/out/approved-AD TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~

| Tier | Compiled / linked | Shader / console shader / GL errors | Wall RGB | Print slots | Picture / share / drawn | Seconds |
|---|---|---|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 | true / 1 / 1 | 29.815 |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 | true / 1 / 1 | 180.029 |

Two sequential 320×180 test browsers. At 21:13:32 temporary p22111.Uh5VVb and local retained copy matched siteHash 6a13686f0c6cacb5a5a32a5b2b6f33c37f34d31991e386d64843f72f95a73208, 4 files, 7,051,988 B. [SHA-256 inventory](SHA256SUMS) includes both logs and local-only test site. No play build, game actions, public changes or other gates.
