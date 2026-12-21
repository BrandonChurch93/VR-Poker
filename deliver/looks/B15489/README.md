# B15485 → B15489 · Blocked preview on return to the lobby

December 20, 2026, Mountain Time (UTC−07:00). This is a local Vitest DOM mock, not a browser or headset visit. The test uses the real buildPage, its click handler and its own queued animation callback. A stand-in Page reports when the fade ends. The user agent, policy, focus, WebGL availability and DOM are simulated. No site, assets, actual WebXR session, layout or speech output was tested.

Base: [AH on lead/join-b15480](https://github.com/BrandonChurch93/VR-Poker/commit/a74a4a7feb5c946f3f558fd5283a8678fd3dd327). Branch: agent/blocked-lobby-b15485. The [test-only commit](https://github.com/BrandonChurch93/VR-Poker/commit/1f74975272cd92555e8e934d6ec91a37cc8ff909) preceded the [page-only change](https://github.com/BrandonChurch93/VR-Poker/commit/4690f3e4947bd5f7c5c04bfcba641950bc93915d). The latter appends the existing blocked-headset warning to the existing goodbye only in the normal post-fade return for a headset browser with no available own-page link. The separate session-end handler and permission checks did not change.

Test: tests/page.blocked-lobby-b15485.test.ts. Git blob 8cfb7f5d031f0a7b9d400c176d3e9eaebe7b03d6; SHA-256 2a7d9da9237578b92396b8a6a40b86df4aa3d0182155ae4aea7388ba33cdb1d7. Before/after page.ts blobs 317b07c8e26b4150af0c8e10bc389931797effe6 and 4c836fae1ab078254407f8c9d96d51ceae0383e5.

## Reproduction

Node 20.20.2, npm 10.8.2, Vitest 4.1.12. Each run used the corresponding pinned files in a sparse working directory without vite.config.ts, using the default Vitest configuration. Files: package.json, package-lock.json, the test above, config/{showcase,look}.json, src/copy.ts, src/core/{config,packs,release,world}.ts, src/hands/mouse-keys.json, src/ui/tuning.ts, src/ui/page/{meter,ownpage,page,still}.ts. The 15 files excluding the type-only world.ts were cross-checked against the fixed Git commit before the second run.

```sh
npm ci --ignore-scripts --no-fund --no-audit --fetch-retries=0
timeout 120s node_modules/.bin/vitest run tests/page.blocked-lobby-b15485.test.ts --reporter=verbose
```

Two starts total, one per revision. Estimate 60 s, hard stop 120 s each. Both had 17,666,204 KiB free. The following are stream transcriptions with ANSI color removed and the working directory abbreviated. The wall times bracket the command; Vitest durations exclude some process overhead. The first command recorded only whole seconds.

## Before · 9:23:08–9:23:10 PM · exit 1

stdout:

```text
Mon Dec 21 04:23:08 UTC 2026
 RUN  v4.1.12 <workdir>

 ✓ tests/page.blocked-lobby-b15485.test.ts > returns focus and the correct lobby status for 'desktop', denied=true 114ms
 ✓ tests/page.blocked-lobby-b15485.test.ts > returns focus and the correct lobby status for 'Quest', denied=false 3ms
 × tests/page.blocked-lobby-b15485.test.ts > returns focus and the correct lobby status for 'Quest', denied=true 9ms
   → expected 'Good night. The chair is still warm i…' to be 'Good night. The chair is still warm i…' // Object.is equality

 Test Files  1 failed (1)
      Tests  1 failed | 2 passed (3)
   Start at  04:23:09
   Duration  528ms (transform 219ms, setup 0ms, import 151ms, tests 128ms, environment 0ms)

Mon Dec 21 04:23:10 UTC 2026
```

stderr:

```text
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/page.blocked-lobby-b15485.test.ts > returns focus and the correct lobby status for 'Quest', denied=true
AssertionError: expected 'Good night. The chair is still warm i…' to be 'Good night. The chair is still warm i…' // Object.is equality

Expected: "Good night. The chair is still warm if you want another go. Immersive mode is not available inside this page. The game plays here with a mouse and keyboard."
Received: "Good night. The chair is still warm if you want another go."

 ❯ tests/page.blocked-lobby-b15485.test.ts:83:27
     81|   expect(sit.disabled).toBe(false);
     82|   expect(focused).toBe(sit);
     83|   expect(say.textContent).toBe([copy.page.over, warning].filter(Boolea…
       |                           ^
     84| });
     85|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```

## After · 9:23:59.217598066–9:24:00.236678377 PM · exit 0

stdout:

```text
2026-12-21T04:23:59.217598066Z
 RUN  v4.1.12 <workdir>

 ✓ tests/page.blocked-lobby-b15485.test.ts > returns focus and the correct lobby status for 'desktop', denied=true 111ms
 ✓ tests/page.blocked-lobby-b15485.test.ts > returns focus and the correct lobby status for 'Quest', denied=false 6ms
 ✓ tests/page.blocked-lobby-b15485.test.ts > returns focus and the correct lobby status for 'Quest', denied=true 5ms

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  04:23:59
   Duration  486ms (transform 204ms, setup 0ms, import 133ms, tests 123ms, environment 0ms)

2026-12-21T04:24:00.236678377Z
```

stderr: empty. The three cases observed the expected initial status, headset option, delayed return, one stand-up, visible lobby panel, enabled and focused Sit button and final status. No hosting changes were made.
