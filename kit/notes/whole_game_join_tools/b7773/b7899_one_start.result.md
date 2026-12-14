# B7899 (7): the ONE start, made once, as it ended

Written 2:55:14 PM MT, Dec 14. Made once by `b7899_one_start.sh` (sha256 a2eb5daf7a02a952892f26b7337d1ac581fc0c44d560df52d6ead2546e41b81f, as pushed in 8b29197b2446016446d2b0c3664d1e90359998ab), after that push and after mail (1933). No retry. No second start.
Files beside this paper: `b7899_one_start.log` (the script's own log), `b7899_one_start.print.txt` (the tool's print whole, 17 lines), `b7899_one_start.record.json` (the tool's record, 12,621 bytes).

## MEASURED

- Begun 2:53:52 PM, put in 2:53:53 PM, ended 2:54:15 PM, put back 2:54:15 PM, script ended 2:54:17 PM MT.
- Gates at the begin: / 1,695 MB; MemAvailable 6,324 MB; 0 vitest runs; 0 chrome; tree status 0 at 07307998cb2eca1b0b812caa47e09c7a6c1c002a; tool 9020625a...; copy 23e8f532....
- The tool's exit: 0. Seconds: 21.763 (bound 27; not cut).
- The print: 17 lines = 14 PASS, 2 NOTE, the total. Last line: `Hostcheck: PASS, 14 of 14 lines. Record: /dev/shm/b7879/hostcheck.changed.json`.
- The new line, the 14th PASS: `PASS  nothing listed in .vercelignore is in the site: 15 rules read (13 with a slash at the start, 2 without); 3915 files of the site, none listed`.
- Against the print of Dec 12 (`diff`, 2 files): 4 places differ and no other: the first load's seconds (0.8 then, 0.7 now); the seconds until ready (8.9 then, 10.6 now); the new line; the total (13 of 13 then, 14 of 14 now) with the record's path.
- The record: `commit` "07307998c+changes"; `pass` true; `cleanBuild` false; 14 lines, 14 passed; `code` names tools/hostcheck.mjs at 23e8f532575d833ccac35583b5ecc1a86cecf2eb7cc07c85e372abce98724334; `ignore` = `{ "file": ".vercelignore", "there": true, "rules": 15, "unread": [], "noSlash": [], "listed": 0, "matched": [] }`.
- Least MemAvailable: 4,954 MB of 43 samples, one every 0.5 s (6,324 MB at the begin, 6,360 MB after).
- / before 1,695 MB, after 1,695 MB.

## The putting back, MEASURED after the run

- `tools/hostcheck.mjs` sha256 9020625a4f7aac135d436e7c72ab66714317e4dd7497cf600c94062710c0c90d.
- `git status --short` prints nothing (0 lines); HEAD 07307998cb2eca1b0b812caa47e09c7a6c1c002a.
- dist: 3,915 files (`find dist -type f | wc -l`); one sha256 over the sha256 of all its files 4fbe4b64a10119ff89df1facead9f9ae06821797f66e55225989329e09115ffa before and the same after.
- The old record out/work/hostcheck/hostcheck.json: sha256 c946149d7a34ecd68e5ea801e66c1c9cfe6d70870cf4e97fa17210cd0f58b6ab before and the same after.
- 0 files left in the temporary folder; 0 chrome; 0 vitest runs.

## Each forecast, stood or fell

| forecast | measured | |
|---|---|---|
| 18 s (bound 27) | 21.763 s | FELL: 3.8 s over the forecast, inside the bound. The tool's own "until ready" was 10.6 s against 8.9 s on Dec 12. Cause UNKNOWN. |
| exit 0 | 0 | stood |
| 17 lines: 14 PASS, 2 NOTE, the total "14 of 14" | the same | stood |
| the 14th line's words | the same, letter for letter | stood |
| the 13 others as on Dec 12, seconds in two lines may differ by tenths | 0.8 to 0.7 s; 8.9 to 10.6 s (1.7 s, more than tenths) | stood for the words, FELL for "by tenths" |
| the record's `ignore` | the same | stood |
| the record's commit "07307998c+changes" | the same | stood |
| the record 12.4 KB | 12,621 bytes | FELL by 0.2 KB |
| / the same before and after | 1,695 and 1,695 MB | stood |
| least MemAvailable above 4,000 MB | 4,954 MB | stood |
| old record in out/ untouched; dist untouched; nothing left in the temporary folder | the same sha256 twice; the same digest twice; 0 files | stood |

## What this is and is not

- A reading of the amended tool over the folder of Dec 12, in software drawing, headless Chrome, from a tree with one uncommitted file: not a proof from a clean commit (rule 6). No bar called MET.
- The FAIL causes were not seen in this run: the folder holds no listed file and the file of today has no fault. They are held only by the test's diff, NOT RUN.
