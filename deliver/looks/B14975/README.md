# B14975 — New Vitest files on the private B14972 join

27/27 files, 222/222 tests passed in 120.54 seconds (Vitest 4.1.12, exit 0). This includes both ball tidy files, both dice tidy files and dice stamp. No result here for prior suites, browser, shader, type or build gates.

Detached commit 8dbc489c426a2e03a72cf280bca3b5bd2347cb0d, tree 776ddf6af681ece7465be73595f6b19f37aa83d8, parent 802f114e207b3ee382032ad9355de4de2dd112cf. Source tree 8d191fa03d1fb857b7c3bc7632c735e89f9946de. The 35-file diff comprises 8 source edits and 27 added test files. The sorted passing suite paths matched files.txt byte for byte and the per-file counts sum to 222. No original tests, B14906 or shop.darts-live-gap were selected.

## Inputs and attempts

Preflight and both invocations used the detached throw75clean sparse worktree. An unused preparation checkout with an untracked dependency symlink was left alone. Installed node_modules hard-linked via cp -al from ../nut at ce4396f13eba06e195137c0fe0c2b8065ae27679; cmp of package.json and package-lock.json and diff -qr --no-dereference of node_modules all clean before launch. No install. Public JSON from the join itself, no linked assets. External approval copy: 15/15 manifest files and all 14 configured names. Both invocations used the same 27 explicit paths with 3 workers. No changes to tracked sources, settings, timeouts or tests.

- run.log: 5,502,251,008 free bytes, 360 s estimate / 720 s outer cap. Collection failed in 6.11 s: 27 failed suites, zero tests executed. Sparse checkout lacked pipeline/blender/sal/sal.json required by src/faces/rest.ts:4.
- sparse.log and imports.log: added that tracked path to sparse selection; blob matched HEAD. Static relative import scan included 504 files. Its only apparent unresolved path is a commented example at listread.ts:12. The test inputs did not request GLBs. The donor's 24 public GLBs including sal-body.rough.glb were separately verified against the join's Git blob IDs, not loaded or rendered for the checks.
- run2.log.gz: 5,502,169,088 free bytes, 340 s estimate / 680 s outer cap. Clean before and after; only invocation to reach test bodies. Complete stdout/stderr, no shortened trace. Run 23:52:18–23:54:21 UTC Dec 20, 2026.

## Reproduce the selection on the detached join

```bash
git diff --name-only --diff-filter=A HEAD^ HEAD -- tests
mapfile -t files < ../out/throw75/files.txt
NO_COLOR=1 VRPOKER_REFERENCE_COPY="$(realpath ../out/approved)" timeout 680 npm test -- --maxWorkers=3 "${files[@]}"
```

From this evidence directory, gzip -dc run2.log.gz | sha256sum gives 27f64adb144df945213622cc72b50abbe4ca001eccebcedcceb3fc1643ba1fed. The uncompressed file is 5,957,175 bytes. The suite rows and final totals are also in results.log.
