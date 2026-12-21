# AD · Typecheck and room shaders

MEASURED Dec 20, 2026 MT. Clean 819c604dc8f6cde9c6f0efa645888a668dcb7a0e, tree 338b16a41b4025f5ecf8045621307aed0d4cc5cf. Fresh filtered checkout, external approved directory copy 15/15 verified, isolated dependencies from identical package and lock at 8:53:36 PM with 10,690,948 KiB free. Public tree 9b3d275849ff1fefce3391349e7805eee86095b0, stock tests/room.shaders.test.ts blob 2fb2084325d3d290102f5b715d45ab35b1020eef.

One invocation each at 8:53:56 PM with 9,887,832 KiB free. [Typecheck](typecheck.log) job 57520 (tsc --noEmit), exit 0 by 8:54:09 PM. [Raw shader transcript](shader.log) job 79325, exit 0 at 8:57:35 PM, 2/2 in 215.40 s. The inlineDynamicImports deprecation remains in the log. Clean working tree at finish.

~~~sh
VRPOKER_REFERENCE_COPY=/home/user/workspace/out/approved-AD TZ=America/Boise NO_COLOR=1 timeout 120s npm run typecheck
VRPOKER_REFERENCE_COPY=/home/user/workspace/out/approved-AD TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~

| Tier | Compiled / linked | Shader / console shader / GL errors | Wall RGB | Print slots | Picture / share / drawn | Seconds |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 | true / 1 / 1 | 29.657 |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 | true / 1 / 1 | 175.759 |

At 8:54:33 PM stock siteHash of temporary p15724.TjWuVY and its retained local copy: d3691c92cf4b30d93fbd046a4a90e3d495cef14bf23f8859b137e8986c8522da, 4 files, 7,050,787 bytes. [SHA-256 inventory](SHA256SUMS) includes logs and local site members. Addendum 015 §2.3 only, two sequential 320×180 test browsers. No play build, release, headset, guest or whole-gate result.
