# AC · Typecheck and room shaders

MEASURED Dec 20, 2026 MT. Clean f6fdca817b6a8c29deebf067d539de736fc5ca35, tree 5fb50ff8b67f7ee1cadb6fd81ea5c6fda63f98e5. Fresh filtered checkout, whole external approved copy 15/15, isolated dependencies from identical package and lock at 8:49:10 PM with 12,484,296 KiB free. Public tree 9b3d275849ff1fefce3391349e7805eee86095b0, original tests/room.shaders.test.ts blob 2fb2084325d3d290102f5b715d45ab35b1020eef.

Both first invocations at 8:49:25 PM with 12,126,500 KiB free. [Typecheck](typecheck.log) job 92997, npm run typecheck (tsc --noEmit), exit 0 by 8:49:36 PM. [Raw shader transcript](shader.log) job 55108, exit 0 at 8:53:03 PM, 2/2 in 214.36 s. The inlineDynamicImports deprecation remains in the log. Clean working tree at finish.

~~~sh
VRPOKER_REFERENCE_COPY=/home/user/workspace/out/approved-AC TZ=America/Boise NO_COLOR=1 timeout 120s npm run typecheck
VRPOKER_REFERENCE_COPY=/home/user/workspace/out/approved-AC TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~

| Tier | Compiled / linked | Shader / console shader / GL errors | Wall RGB | Print slots | Picture / share / drawn | Seconds |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 | true / 1 / 1 | 29.715 |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 | true / 1 / 1 | 174.950 |

At 8:49:55 PM stock siteHash of temporary p14357.gOTYHS and its retained local copy: 26e2eb831cce1c560dde52c60f4c0086532847402a5f4f38bf5a1cbefa2df799, 4 files, 7,048,596 bytes. [SHA-256 inventory](SHA256SUMS) includes logs and local site members. Addendum 015 §2.3 only, two sequential 320×180 test browsers. No play build, release, headset, guest or whole-gate result.
