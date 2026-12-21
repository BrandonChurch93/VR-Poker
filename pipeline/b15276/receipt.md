# B15276 — clean T stock shader and type gates

Both gates passed on commit `8d86c9561fb9e45b6ba467c42ff5eeff66eced9d`, tree `d4d7937b9fb736a6b71bd481276985a673ba92fc`. One shader invocation. Two typecheck starts, both retained. No code or fixture edits. All times Mountain, December 20.

## Fresh shader check

19:51:55–19:55:40, exit 0. [Output](shader76.log) (ANSI and trailing whitespace stripped). Stock `tests/room.shaders.test.ts` blob `2fb2084325d3d290102f5b715d45ab35b1020eef`. Chrome for Testing 159.0.8154.6, SwiftShader, 320×180, separate sequential browsers. Test-runner duration 222.20 s.

| Tier | Compiles | Links | Shader / console / GL errors | Wall RGB | Print slots | Developed, share, drawn | Time |
|---|---:|---:|---|---|---:|---|---:|
| Rough | 142 | 71 | 0 / 0 / 0 | 117, 84, 60 | 6 | true, 1, 1 | 31.655 s |
| Film | 216 | 108 | 0 / 0 / 0 | 116, 83, 59 | 6 | true, 1, 1 | 179.852 s |

No prior out/work/site, node_modules/.vite or dist in this new worktree. One new process-local frozen worker directory `p16743.pZKj9p`, hashed in place via siteHash: `6f063d61c89830ce76c6bd6148d0f465804e2ce66dc3776fcd84a9012728080e` (4 files, 7,039,633 bytes). Served beside full public tree `9b3d275849ff1fefce3391349e7805eee86095b0` (3,897 files). Both tiers used the same new process-local site as designed. Build warning about deprecated inlineDynamicImports, not a shader error. No play build, deploy or headset result.

## Typecheck

- [First start](type76.log), exit 1: TS2307 in tests/faces.backed22.test.ts, sparse workspace omitted kit/notes/third_reader/backed22.ts. Not a successful typecheck.
- [Approved second start](type76b.log), 19:55:43–19:55:52, exit 0. Same clean T after materializing missing dependencies, including all eight kit TS files. Verified helper blob `0e921c5404c8fd21f358e156e7cce8c532d90499`; its static imports are Node built-ins. No other diagnostics.

Historical commands with VRPOKER_REFERENCE_COPY set to the whole verified copy under out/work/b15276 (15 checks; manifest SHA-256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83). At least 13 GiB free before install and invocations:

~~~sh
timeout 120s npm ci --ignore-scripts --no-fund --no-audit
timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
timeout 180s npm run typecheck
~~~
