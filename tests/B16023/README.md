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
