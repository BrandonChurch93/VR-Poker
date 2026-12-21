# B16493 — combined-tip hands and sound integration

Stock hands passed all 17 rows. The one focused unit invocation passed 56/56 across 6 files. Both exited 0 on the clean lead/join-b16496 commit `541025070cc6a5d6221ebb0f90a54273f810b110`, tree `b9f0f3fdc04ac01bb34061644756dde21c1facc7`. This covers only the listed checks, not a gate, hardware, a later revision or the incomplete broader B16484 selection.

## Commands and evidence

- [Hands log](hands.log), `npm run hands`, 4,573 bytes, SHA-256 `1d0c80e4ef662b9e9f934b8a76d60473272ee65b71a882c33182aabfc2a66ed6`. No --out, image input or render. All 17 grip lines passed, including the fan and lamp chain.
- [Vitest log](vitest.log), 16,668 bytes, SHA-256 `dcf097f4471a153d5400ebe6cc0db509118f3bb1f4fab3ed9be18286a1d6b937`. B16476 9, B16480 13, B16483 11, B16485 5, B16491 3, clippers-dual 15. Vitest reported 8.65 s.

```sh
npm test -- --project=unit tests/B16476/paired-cut.test.ts tests/B16480/stale-shot.test.ts tests/B16483/cut-track.test.ts tests/B16485/origin.test.ts tests/B16491/peanut-cut.test.ts tests/clippers-dual/voices.test.ts
```

Combined stdout and stderr captured directly to files under out/work; both log copies compared byte-identical, including terminal formatting. Separate process-group watchdogs, no retry, no test or timeout changes. No parts, typecheck, report generation, deployment or other tests.

## Preparation and limits

21 December 2026 MT. Node 20.20.2, npm 10.8.2. Disk figures are available bytes before each step and allowance in addition to the 5 GiB reserve.

| Start | MT | Estimate / cap | Available | Allowance | Exit |
|---|---|---|---:|---:|---:|
| Sparse checkout / install | 07:52:47–07:53:07 | 4 / 8 min | 11,259,383,808 / 10,015,789,056 | 3 / 2 GiB | 0 |
| Hands | 07:53:11–07:53:21 | 4 / 8 min | 9,649,360,896 | 1 GiB | 0 |
| Vitest | 07:53:24–07:53:35 | 5 / 10 min | 9,637,212,160 | 1 GiB | 0 |

Installation: `npm ci --offline --ignore-scripts --no-audit --no-fund --include=dev --include=optional`, 123 packages. Verified tracked files present: kit/notes/third_reader/backed22.ts, pipeline/faces/lips_gap.ts, pipeline/look/bench/hands_tools/card_fit.ts and hold_fit.ts. No reference originals checked out. Stock prepareReferences copied Git objects for tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 into independent out/work storage; manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 verified. VRPOKER_REFERENCE_COPY pointed only to that copy; Git lazy fetching, replacement objects and protocols disabled during checks.
