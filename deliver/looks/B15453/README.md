# AE · Stock room shader check

20 Dec 2026 MT. Clean 0d151e14f4068a1ed7418c2f42554db691d41bd9, tree 92f603f51e3eef69aa4ccbba73d50b4443f6b49f. Fresh filtered checkout, Git author/committer and source trailer checked. References omitted from checkout: subtree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 identical to AD, [external copy verified 15/15](refs.log). Isolated dependencies copied with identical package and lock; 8,483,520 KiB free before copying. Public tree 9b3d275849ff1fefce3391349e7805eee86095b0; stock tests/room.shaders.test.ts blob 2fb2084325d3d290102f5b715d45ab35b1020eef.

Zero prior AE shader attempts. Job 69751 started 21:06:32 with 8,118,012 KiB free, estimate 290 s, cap 580 s. Exit 0 at 21:10:11 with 8,104,196 KiB free and clean working tree. [Transcript](shader.log): 2/2 in 215.76 s; inlineDynamicImports deprecation warning preserved.

~~~sh
VRPOKER_REFERENCE_COPY=/home/user/workspace/out/approved-AD TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~

| Tier | Compiled / linked | Shader / console shader / GL errors | Wall RGB | Print slots | Picture / share / drawn | Seconds |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 | true / 1 / 1 | 30.711 |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 | true / 1 / 1 | 178.373 |

At 21:06:44 temporary p20310.rGfy0v and its retained local copy matched siteHash b1208ee153dd9618508371927f0cbdb44485b9a27a6aeeee4204f299220e9b99, 4 files totaling 7,051,405 B. [SHA-256 inventory](SHA256SUMS) lists both logs and local-only site members. Two sequential 320×180 test browsers only; no play build, typecheck, guest check or deployment.
