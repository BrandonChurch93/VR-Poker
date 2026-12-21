# VR Poker — B14982 room shaders

MEASURED Dec 20, 2026, America/Boise. Both rows passed in one invocation on a fresh dedicated sandbox. No other render or guest ran alongside it. No test, timeout, asset, or configuration changes.

## Inputs and checks

- Branch tested: lead/join-b14981, commit 0c48dd2d1b2108a16fdbf05d1928b8ed52af5d5b, tree 7a348298640a42c81ac1f6299f3e02b0127a6794. Same HEAD and tree before and after; git status --porcelain empty both times. Evidence added only afterwards.
- Approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 exported by Git object ID outside the checkout. sha256sum -c MANIFEST.sha256 passed 15/15, 14/14 configured keys present. VRPOKER_REFERENCE_COPY pointed at the verified external out/B14982 folder. No masters checked out.
- Public tree 9b3d275849ff1fefce3391349e7805eee86095b0: 3,897/3,897 nonempty files individually rehashed to their Git blob IDs, 233,683,166 bytes, including 12/12 men GLBs. Vite page facts: 16 named inputs, 1,838 register rows. Config SHA-256 3d02c4f1ecc29e5f5b276bf289e4aaa58d3cf542f89f97a8852d39cd8080f591.
- Git blobs: tests/room.shaders.test.ts 2fb2084325d3d290102f5b715d45ab35b1020eef, tests/shop.printpicture.rows.ts d9042c502568852280612d170129eb712469689f, vite.config.ts dc334f17473b514384bbd27a3f9aa7b4c8f76c41, package-lock.json 311fe9aedbe1735f976057892739a223459a5644.
- Four CPUs, Node v20.20.2, npm 10.8.2, Google Chrome for Testing 159.0.8154.6, repository SwiftShader launcher. Sparse inputs job 95543 17:03:15–17:03:22 (cap 17:09:15); npm ci --no-audit --no-fund job 15265 17:03:24–17:03:30 (cap 17:07:24), 123 packages. Free bytes before/after install: 17,743,912,960 / 17,205,514,240.
- Job 88550 PID 2243, 17:03:42–17:07:15 (6 min estimate, 12 min outer cap 17:15:42). Native 180,000/360,000 ms row limits. Two-second disk samples, 5,500,000,000-byte guard, minimum observed 17,168,838,656 bytes.

## Full test output

Command: `npm test -- --project browser tests/room.shaders.test.ts --reporter=verbose`. Terminal colors removed. The stderr warning is separate below.

```text
> vr-poker@0.0.0 test
> vitest run --project browser tests/room.shaders.test.ts --reporter=verbose

 RUN  v4.1.12 /home/user/workspace/referee

stdout | tests/room.shaders.test.ts
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.

stdout | tests/room.shaders.test.ts > room WebGL2 shader compile and link check (M178) > compiles and links every rough room program with walls and a developed photo drawn
[room.shaders] tier=rough compiled=142 linked=71 shaderErrors=0 consoleShaderErrors=0 wallRgb=[117,84,60] night.later printSlots=6 glErrors=0 developed=[{"row":"print_1","thing":"made.1","picture":true,"share":1,"drawn":1}]

 ✓ browser  tests/room.shaders.test.ts > room WebGL2 shader compile and link check (M178) > compiles and links every rough room program with walls and a developed photo drawn 28988ms
stdout | tests/room.shaders.test.ts > room WebGL2 shader compile and link check (M178) > compiles and links every film room program with walls and a developed photo drawn
[room.shaders] tier=film compiled=216 linked=108 shaderErrors=0 consoleShaderErrors=0 wallRgb=[116,83,59] night.later printSlots=6 glErrors=0 developed=[{"row":"print_1","thing":"made.1","picture":true,"share":1,"drawn":1}]

 ✓ browser  tests/room.shaders.test.ts > room WebGL2 shader compile and link check (M178) > compiles and links every film room program with walls and a developed photo drawn 175288ms

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  17:03:44
   Duration  209.99s (transform 3.04s, setup 0ms, import 5.54s, tests 204.28s, environment 0ms)
```

```text
[warn] `inlineDynamicImports` option is deprecated, please use `codeSplitting: false` instead.
```

Exit 0. Coverage: 320×180 room.v1 and room.v2, back-wall pixel from room.v1, developed camera print in night.later. The test observes only programs exercised by those draws. It does not replace a whole film still, hardware headset testing, or other join gates. This separate joined commit result neither reruns nor resolves the cause of H's earlier timeout.
