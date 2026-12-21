# B16023 · Joined R checks

MEASURED on detached [R 3aac0ae8f17139aab6d6deba5c8840052cbc8451](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451), tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2 on lead/join-b16021. Evidence only in a separate sparse worktree. All times below are Dec 21, 2026 MT. Every npm command ran serially in a dedicated process group with SIGKILL at the stated deadline and a 5,368,709,120-byte free-space floor. No suite, test logic, package or config edits.

## Typecheck

**Passed**: `npm run typecheck` invokes the pinned `tsc --noEmit`. No diagnostics on start 2. The first run exposed missing imports from the sparse checkout, not an adjudication of the candidate's code.

| Run | Start | Seconds | Free bytes before | PGID | Estimate / kill (s) | Exit |
| --- | --- | ---: | ---: | ---: | --- | ---: |
| [npm ci --no-audit --no-fund](install.txt) | 02:07:07 | ~7 | 17,748,508,672 | 2342 | 120 / 235 | 0 |
| [Typecheck 1](typecheck-red.txt) | 02:07:20.484 | ~10 | 17,284,157,440 | 2552 | 40 / 78 | 1 |
| [Typecheck 2](typecheck.txt) | 02:07:50.773 | 9.636 | 17,284,014,080 | 2865 | 40 / 78 | 0 |

Node 20.20.2, npm 10.8.2; all nine installed direct versions matched package declarations and lock. One trailing blank removed from the passing console (original SHA256 ed6388cf07dcaff39561345978932aae106baf889ac782014dd41bac02fec01f). Start 1 duration approximated by the console's last modification. No timeout. After start 2: 17,284,014,080 free bytes and empty git status.

Both starts included the entire [tsconfig include set](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tsconfig.json): src, tools, tests (all 2,040 TS files, including 316 nested files), vite.config.ts. Typechecking is not execution of those suites. Start 1 had 7,862 tracked files, 26 TS2307, nine TS7006 and two TS7053 diagnostics. Checked static imports, brought in the missing tracked pipeline/faces/lips_gap.ts and pipeline/look/bench/hands_tools/{card_fit,hold_fit}.ts from R, and matched all 7,865 files to Git before the authorized second start. No other change between checks.

## Joined room shaders

MEASURED: 2/2 on the only start of `npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose`, exit 0, 02:08:11.609–02:11:55.721 (224.113 seconds), PGID 3096, 300 s estimate / 595 s kill. Free bytes 17,276,002,304 → 17,201,000,448. [Console](shader.txt), with root redacted and trailing whitespace removed; original SHA256 3ead842527a47dda79494675be21252b272e1c49ffa3a59f47b87b2640b9fe27. Deprecation warning preserved.

| Tier | Seconds | Compiled / linked | Wall sample RGB | Shader / console shader / GL errors |
| --- | ---: | --- | --- | --- |
| rough | 32.288 | 142 / 71 | 117,84,60 | 0 / 0 / 0 |
| film | 182.307 | 216 / 108 | 116,83,59 | 0 / 0 / 0 |

Both tiers kept six slots, with night.later print_1 made.1 picture true, share 1, drawn 1. These are the selected room programs, not evidence of whole-night behavior or headset quality. Before the shader check, added remaining pipeline JS/TS family sources and verified 8,370 tracked files against R. Sparse omissions at shader and host: 11,217 pipeline, 3,644 audio, 318 out, 69 references. This is not sufficient for the entire historical Vitest suite.

## Strict local hostcheck

MEASURED: [14/14 passed](hostcheck.json), strict true, no warning rows. [Console](host.txt) from one `node tools/hostcheck.mjs --strict` with the actual tracked vercel.json. Exit 0 on a clean [standard build](build.json) made by hostcheck, not build:play. No dist existed beforehand. 02:11:59.115–02:12:38.312, 39.197 s, PGID 5488, estimate 180 s / kill 355 s. Free bytes 17,200,984,064 → 16,907,190,272. The shader group was gone before hostcheck and the candidate remained clean after both checks.

3,917 files, 285,555,809 bytes. Largest vince-head.film.glb 9,989,532 bytes vs 10,000,000 allowed. Four files / 6,905,181 bytes to the Sit down button at 0.603 s; 55 files / 74,043,950 bytes to game-ready at 9.16 s. No outside or missing requests. All 3,162 named audio files present and five music credit lines in the build. Top-level local XR permission allowed; vercel.json sets no Permissions-Policy header. UNKNOWN for a deployed origin, embedded player, live guest or physical headset. No deployment or signed-out visit.

    1ef521f30b538d5ddf7e5bc7e4c737690bbc5f557990619ed2a8401fb0a9fa9f  hostcheck.json
    3cca12dd35df1998460b856154cee9905a4355244fe6527cfd49f208bcb3673a  build.json
    6cbf72cfdebbd6d442f3e12aef07d0d943cb40f461a5fbe07fd1fdaac9a08383  host.txt
    d8df5cefed7f5ffcd688b7743b277bdc50ce163b5603f7a46365e0df80dd9164  dist/index.html
    2a49ac3b43c06898a90ed1991a9e4e429263ebd7b50d0d196438b59d3a602394  dist/lobby-still.png

## Inputs

Fresh shallow sparse checkout, all 13 root files including vercel.json, src, public, script, scripts, sound, parts, tools, tests, config, kit, audio FORMAT/LEDGER and music sources, plus the five imported pipeline JSONs. Empty status before commands. The initial 16-ID bulk fetch reported a bad revision; no working copy was made from it. A subsequent authorized Git promisor fetch by exact blob IDs succeeded. The stock reference setup verified 16 blob IDs, the 15 SHA256 manifest entries and configured coverage under out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. VRPOKER_REFERENCE_COPY pointed only there. No protected originals checked out. VRPOKER_AGENT=candidate_program_operator, NO_COLOR=1.

Compared with [P](https://github.com/BrandonChurch93/VR-Poker/compare/b77881f3bf6f14286ebb38533b6c5f55719c441f...3aac0ae8f17139aab6d6deba5c8840052cbc8451), R changed only nine files in src: main.ts, shop/{engine,hears,system}.ts, sound/{index,system,things,wants}.ts and ui/page/seat-visibility.ts. No tool, test, policy, package, public asset or room shader text changed.

Input SHA256:

    9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json
    f011e33f640af8fdd3cf145a09338808f390883769790142a9151396f44a5e13  vercel.json
    8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a  tests/room.shaders.test.ts
    abd8b254df950e791e2830d5fbbd0af87b527c1761d63ad63ccea83dac09f8d0  tests/shop.printpicture.rows.ts
    1006308b9b97fe54bc02cece5922388be97578c5b9e9c552f66bccc802a24387  tools/lib/browser.mjs
    1fddae1e3743eea6e8d51c59c2c052615ebad6818bc6e9a84d036ffbb7409886  tools/lib/frozen.mjs
    43a2a1c53287ec0213a5a34a52392629a0c82a45f99d37b285725aeb3b546dc9  tools/build.mjs
    1f3e79070566e2aba5473db61c407cfe876cded74a31bbad43b39c94745e6cbc  tools/hostcheck.mjs
