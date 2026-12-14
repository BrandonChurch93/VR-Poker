# B7795 (v): what a type check of the tree of (ii) would cost. On paper only; nothing run

Clock read 10:21:29 AM MT, Dec 14. Root free 1700 MB. Made by the joiner. No type check, no test, no fetch, no checkout, no merge, no worktree made. Every number below is read from a file, from git or from a log already kept; each says which.

The tree: e3f7bc7db04bd1808a0e0e6bbe49c10c56fca263 (72216020, then de06a74e, then ff16c96a on 07307998, by merge-tree; paper b7795_item4.07307998.md, commit 3165efa7c33cd291c3122f1fddf3a3e9b93c995f). Against 07307998 it changes 5 files: src/scenes/table/draw.ts, src/scenes/men/reach.ts, src/scenes/sal/built/man.ts, src/scenes/sal/built/wrist.ts, and the new tests/men.topuprise.test.ts.

## What the type check reads (MEASURED, by file at 07307998)

- package.json l.69: `"typecheck": "tsc --noEmit"`. tsconfig.json: `"include": ["src", "tools", "tests", "vite.config.ts"]`, noEmit, skipLibCheck, `"types": ["node", "vite/client"]`. TypeScript 7.0.2 (package.json l.80; node_modules/typescript/package.json).
- Those paths at 07307998 (`git ls-tree -r -l 07307998 -- src tools tests vite.config.ts tsconfig.json package.json`, summed): 1,746 files, 25.9 MB. The whole tree at 07307998 is 21,433 files, 5,495 MB (pipeline 4,241 MB, references 308, public 223, kit 40); a type check needs none of that.
- The tree of (ii) changes none of package.json, the lock file, tsconfig.json or vite.config.ts (its 5 files are named above), so the node_modules that serve 07307998 serve it: /home/user/workspace/VR-Poker/node_modules, 358 MB (`du -sm`), on /.

## Seconds (one reading held; MEASURED then)

- `npx tsc --noEmit` on 07307998 itself, in the standing tree, Dec 12, 6:29:20 to 6:29:28 AM MT: exit 0, 8.16 s (log /dev/shm/b6986/seq31.log line 3; my forecast then 15 s, bound 60 s). Nothing else of mine ran beside it.
- That is the only reading of this base I hold. FORECAST for the tree of (ii): 8.2 s (5 files of 1,746 differ); bound at 1.5 times: 12.3 s. STATED, not measured: a first run in a new folder may be slower by the reading of 1,746 files not yet in the page cache.

## Memory

- UNKNOWN. I hold no reading of the type check's memory: the log kept seconds and the disk, not memory, and /usr/bin/time is not on this machine (`ls /usr/bin/time`: no such file).
- What can be said, MEASURED at 10:21 AM: MemTotal 7,957 MB, MemAvailable 6,275 MB, 4 processors. Nothing of mine runs but one idle vite (pid 1382, 402 MB resident) and the idle chain.
- A reading would come free with the run: the highest resident memory of the process read from /proc/<pid>/status (VmHWM) every half second by the script that starts it. No more starts for it.

## Where a work tree would stand: three ways, with their MB

1. **No work tree: the files written out into /dev/shm.** `git archive <tree> src tools tests vite.config.ts tsconfig.json package.json | tar -x` into a new folder in /dev/shm: 25.9 MB in memory, 0 MB under /. node_modules by one link to the standing tree's (the way /tmp/wt/m3 has it since Dec 6: `ls -ld /tmp/wt/m3/node_modules` shows the link). No branch, no ref, no index, no worktree record in the repo. The tree itself must be made again first, since the store went with the lead's word: three merge-trees with the object folder set to /dev/shm (the three tops stand in /dev/shm/b7211/objects, 452 KB, `git cat-file -t` says commit for each; no fetch): about 4 s by the reading of 10:18 AM, under 1 MB in /dev/shm, time stamps only under /. Removed after: one `rm -rf` of the folder. Sum: about 27 MB of memory for about a minute, 0 MB of disk.
2. **A new work tree in /dev/shm, sparse to the same paths.** The same 25.9 MB in memory, and under / the repo's record of it: an index of about 2.5 MB (`ls -la .git/worktrees/m3/index`: 2,570,199 bytes for the same 21,433 paths) and a few KB. It needs a commit to stand on, so the three merge commits would be written (in /dev/shm as in way 1, or under /, some KB). It leaves a worktree record to prune. No gain over way 1 for a type check alone.
3. **The work tree that stands, /tmp/wt/m3** (branch wg-n7, at 07307998, status 0 lines, sparse: src, tests, config, kit, tools, parts and the root files; 160 MB without node_modules; node_modules by link). Three merges with --no-ff --no-commit, or one checkout of the tree's 5 files, would add under 0.1 MB there. But that is the tree the next line is to be laid in, and a merge or a checkout in it is what B7795 does not grant; after the type check it would have to be put back to 07307998 by hand. 0 MB, and the most to undo.

Of the three, way 1 writes nothing under /, makes no ref and touches no tree that stands. STATED: that is the one I would forecast for; the lead rules.

## What it would cost in all, way 1 (FORECAST)

- Starts: 1 (the type check). Git before it: 3 merge-trees and 1 archive, about 6 s.
- Seconds: type check 8.2 s forecast, 12.3 s bound; all of it under 30 s.
- Memory: 27 MB in /dev/shm for the files; the type check's own: UNKNOWN, read while it runs.
- Disk under /: 0 MB written. Root stands at 1700 MB against the 1,640 MB of B7018.
- Processes: 1; no browser, no vite, no test runner.

## What it would tell and what not

- It would tell: exit 0 or the list of type errors in the tree of (ii).
- It would not tell: whether any test passes; whether the three do together what each does alone; anything of the look. It is not one of the gates of record for a laying (B446: tsc and the three, on the laid commit in the tree of record); a type check of a tree made by merge-tree outside the line is a reading before, not the gate.
