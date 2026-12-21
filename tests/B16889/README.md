# B16889 · Development suite, interrupted at the time limit

**Not a pass.** Dec 21, 2026, Mountain Time. Stock run on `lead/join-b16887`, commit `0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523`, tree `067671e52d88148d98cbcf82f05f0f317d3afafe`. No fixes, overlays, changed expectations, browser flags, test filters or replacement assets. This receipt describes only this tree; it does not test later fixes.

## Measured

- The tracked stock match set is 2,125 `tests/**/*.test.ts` plus 2 `pipeline/**/*.test.mjs`. The configuration puts 2,001 in unit, 33 in nights, 93 in browser (all named paths present). This is a static denominator, not a final Vitest banner.
- [File summaries and all 80 failing titles](results.log) are in emission order, ANSI removed. 66 distinct completed file summaries, 53 green and 13 red, 1,897 cases on those summaries, 1,817 passed by subtraction, 80 failed, no skips reported on those files. No final assertion diffs were emitted. These are observed red tests, not 80 established production defects.
- **2,061 files have no final result.** Two unit files printed partial stdout without completion: `tests/table.potstep.test.ts`, `tests/hands.mouse-reach-two.test.ts`. The other 2,059 have no completion or identified stdout. Neither serial nights nor serial browser was reached. In particular `tests/room.shaders.test.ts` was included in browser, not filtered, but has no result. No visual, headset or release claim.
- The raw 2,700,440-byte stdout/stderr log was preserved outside the checkout and supplied compressed to the lead. Its uncompressed SHA-256 is `0c6cd87626dea9a532b7456d86f9790d015f535f7cb8c5a3fd8b393b2ec14141`. Both typecheck logs and individual failure-group excerpts were retained separately. No raw media or cache committed.

## Setup and timing

Depth-one blob-filtered sparse checkout. Detached approved tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798` extracted by object ID outside the checkout under out; 15/15 manifest digests matched. Manifest SHA-256 `862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83`. No originals materialized. Initial disk 18 GiB free, 15 GiB late in run.

Node 20.20.2, npm 10.8.2, Vitest 4.1.12. `npm ci --no-audit --no-fund` installed 123 packages before changing from B16875 to B16887; identical package and lock blobs. Stock strict `npm run typecheck` (`tsc --noEmit`) at 11:39:10 returned 1 at 11:39:21 with only `tests/faces.backed22.test.ts(13,26): error TS2307: Cannot find module '../kit/notes/third_reader/backed22' or its corresponding type declarations.` This was a sparse checkout omission, not a code defect. All 308 kit notes were materialized by 11:39:31 from the same commit, ten seconds into stock execution and before any file summary. The affected spec has no reported result. On the complete input set, `taskset -c 3 npm run typecheck` ran 11:39:40–11:40:15 and exited **0** with no diagnostics.

The path audit found 20,098/20,098 selected tracked paths present, including all 3,714 audio, 3,897 public, 2 parts, 2,407 tests, source, tools, kit, and out/night. Of 24,028 paths, 3,930 omitted: 16 protected set, 53 drafts, 3,668 pipeline/look proof media, 193 out media and trial patch. No matching direct test reads of omitted assets identified. Git status was clean before and after the stock run.

`taskset -c 0-2 npm test` started 11:39:21. Three visible CPUs gave two default unit workers; the configured nights and browser groups each use one. No test arguments. A 5,380-second outer timeout beginning at 11:39:10 with five-second kill grace bounded both stages, ending 13:08:50, after 5,369 seconds of stock execution. No remaining workers. There was no normal npm exit report; the outer pipe's tee exit is not the test result. No restart.

## Failure routing

Paths below are under `tests/` with suffix `.test.ts`. Numbers are declaration lines, not inferred assertion stack traces. The linked log preserves the exact case names, controls at file level, and times.

| File | Red / reported | Evidence |
|---|---:|---|
| faces.head.vince | 10 / 47 | 540, 585, 596, 665, 719, film and rough. Toothpick proportions, contact, tooth crossings, inner end, closed lips. Laugh clearance −1.94 and −2.46 mm against 0.30 mm allowed penetration. |
| faces.unvoiced | 1 / 90 | 528. Seed 1987 F1.12 busy-then-row count 0, not positive; starts 14332, 20316, 37844, 48568, 49524, 96480, not 101020. Manual handoff control passed. |
| faces.wordless | 10 / 48 | 282, 850, 906, 936, 977, 1059, 1083, 1130, 1164, 1266. Real gaps, scheduling, holds, interruption and review exclusion. |
| shop.nomoney | 18 / 34 | 309 and 767 seeds 18, 41, 198, 35, 22, 7 each; 367 seed 93; 414 seeds 122, 51, 52; 443 seed 30; 785 seed 166. Orders, plate and line lockouts. |
| scene.sal.body-wholestep | 14 / 27 | Seeds 2, 1987, 3: 4, 2, 8 failures respectively. Off-step holds, elbow, clearance from drawn stacks. |
| talk.siren | 6 / 21 | 466, 485, 517, 541 twice, 631. Chained game/talk and street readings, nights read and no-span check. Quiet, interruption and pair controls passed. |
| men.pacebefore | 4 / 21 | 229 rough shoulder case 149754 ms vs 120000 ms limit (possible timeout, not confirmed); film passed. 683 Sal long-list mismatches 29/63/42 for seeds 2/1987/3. |
| livesound.played | 1 / 17 | 171 B206 plan-or-play exclusivity. Played-row code check passed. |
| shop.clip-borders | 4 / 34 | 281 right hand, both directions and 30/90 ticks per place. |
| table.fancarry | 1 / 10 | 457 cut-sip roll and hold clearance. |
| hands.aim-served | 7 / 27 | 470 Donnie to Sal, 500 bare skin ×3, 564 Sal serving reach, 617 held-out clippers both hands. |
| men.handson | 1 / 18 | 465 dice tossed at Donnie, hands.throw.donnie. |
| shop.seated-18 | 3 / 45 | 377 right-hand Donnie clippers; 477 firecrackers and lighter; 552 firecracker fuse guide. |

## Future coverage, not executed

No repository-specific shard runner identified. The pinned Vitest BaseSequencer supports `npm test -- --shard=i/N` (substitute every one-based index), ordering specifications by the hash of their root-relative paths, splitting before project sequencing. For a separately authorized run use identical clean SHA and inputs, strict typecheck, one isolated checkout per machine, fresh caches and the same concurrency ceiling. Reconcile every shard's exact file and project set against discovery on that SHA, requiring one result per file, no omissions or duplicates, and explicit shader output. Shards are not a single unfiltered invocation.

For illustration only, with the 2,127 tracked paths here split eight ways, shard 4 contains room.shaders. Summing only the 66 completed files' reported durations by that split yields 1262, 698, 1116, 2056, 1202, 766, 1107, 2273 seconds rounded. This ignores 2,061 unresolved files, worker overlap and setup; it is not an ETA or a promise any shard finishes. The slowest completed files were talk.siren 982554 ms, faces.wordless 852460 ms, scene.sal.body-wholestep 635227 ms, table.award-early-pickup 628472 ms and men.pacebefore 602559 ms.
