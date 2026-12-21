# B16170 — Joined sound interactions and room shaders

On Dec 21, 2026 UTC, all five unchanged files passed on detached d801855e8157c25184f2fd7193deef620707de57 (tree b2b5e32785ed236c573812fc0cc847580e6a5580). The evidence branch was created after the tests. The two logs preserve stdout and stderr, including terminal codes. The first three lines identify UTC start, commit and tree; clean, 15 and free bytes are the checks immediately before each command.

| Start | Estimate / ceiling (s) | Elapsed incl. checks (s) | Free bytes before | Result |
|---|---:|---:|---:|---|
| Sparse setup 10:20:59 UTC | 90 / 180 | 16.032 | 17768968192 | 62 pipeline TypeScript files, 3897 public files, index.html and all five tests present |
| npm run typecheck | 30 / 60 | 9.516 | 17345396736 | 8.953 s, exit 0 |
| npm test (full invocation in joined log) | 300 / 600 | 314.534 | 17345388544 | 24/24, exit 0; over estimate, below ceiling |

Setup reused the installed dependencies with identical package.json and lockfile (Git blobs 841b22884a039c2b6c726156057367c02434f6a5 and 311fe9aedbe1735f976057892739a223459a5644). The checked Git-object copy moved to sibling out/b16170, named via VRPOKER_REFERENCE_COPY. All 15 hashes matched before each start. The reference tree stayed unchanged. The working tree was clean before both commands and after the group, with 17338241024 bytes free at handoff.

One worker, no filters within files, skips or retries. Draw slides 3/3, fold 5/5, radio 2/2, keys 12/12, shaders 2/2. The unchanged shader test (blob 2fb2084325d3d290102f5b715d45ab35b1020eef) built its own temporary site. Vite warned about deprecated inlineDynamicImports. Rough and film linked 71 and 108 programs respectively, each with six print slots, one fully developed picture, and zero GL, shader or console shader errors. This checks recorded sound events and software WebGL2, not listening or hardware.
