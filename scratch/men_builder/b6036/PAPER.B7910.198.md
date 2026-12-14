PAPER.B7910.198: B7910 5 (i). The forecast, on paper, for the first two starts on agent/men-heldpay-not-offered-1 (6e1b7052): the type check and the count. NOT GRANTED; nothing is started by this paper.
The men's builder. 03:13 PM MT, Dec 14 (TZ=America/Boise date). Forecast .197 pushed before its reads. It calls nothing MET.

MISSES, MINE, FIRST
- None that changes a number mailed. Of .197: CF1 STOOD (12 files differ, none under references/). CF3 STOOD (tsconfig.json: noEmit true, no incremental, no build info file). CF4 STOOD by the folder that is there (node_modules/.vite, 8 MB; no node_modules/.vitest); vite.config.ts was read to its line 60 only and names no cache there. CF2 NOT DECIDED and not needed: the count reads public/assets/men/<man>-<part>.<tier>.glb and public/models/table/table.<tier>.glb (tests/men.padsin.helpers.ts 58 and 175); no file under public differs between de06a74e and the cut, so the way below leaves every such file as it lies. Whether they are tracked: NOT READ.

THE CHECKOUT (MEASURED by git; the choice is the lead's)
- A whole worktree is NOT POSSIBLE: the cut's tree is 21,438 files, 5,494.6 MB; / has 1,711 MB free and /dev/shm 3,531 MB free of 3,979.
- IN PLACE, my advice: from scratch/men_builder-b7162-top at de06a74e, tree clean, "git checkout --detach 6e1b7052". de06a74e and the cut differ in 12 files, 1,720 lines in and 307 out, 93 KB more: kit/notes/table-payhold.b6759.forecast.md (comes), src/core/world.ts, src/main.ts, src/scenes/men/reach.ts (313 in, 29 out), src/scenes/table/handsteps.ts, index.ts, money.ts, tests/men.heldpush.test.ts, tests/men.padsin.helpers.ts, tests/men.padsin.test.ts, tests/table.payhold.test.ts (these four come), and tests/men.topuprise.test.ts (268 lines, on de06a74e and not on the cut: it LEAVES the working tree while the cut is checked out and comes back with de06a74e; it is tracked, nothing is lost). Cost on /: under 1 MB. After the two starts "git checkout scratch/men_builder-b7162-top" puts de06a74e back; git status 0 lines before, between and after. No local branch is made.
- This MOVES MY CHECKOUT for about six minutes, against B7904 2's "Your checkout is not moved": it needs your word by name.
- A part worktree in /dev/shm (src, tests, tools, config, public and links): size NOT MEASURED, it would need links into the tree; not advised.

START 1, the type check: NO_COLOR=1 TMPDIR=/dev/shm/men_builder-b6106/b7910/tmp timeout 120 npx tsc --noEmit
- Seconds: 6 (5 and 6 read on Dec 12), between 5 and 20; bound 120.
- Writes: nothing in the tree (noEmit); its words to /dev/shm/men_builder-b6106/b7910/tsc.txt. / change: 0 MB forecast.
- Memory: NOT IN HAND from Dec 12; forecast under 1,500 MB at its highest; 6,738 MB free now.
- Forecast: exit 0, 0 lines. 9 in 10. The eight lines out leave no name behind (saidMore 0 times, brackets balance) and tsconfig asks for no unused-name check.
- A red here STOPS the list: start 2 is not run; the lines are mailed, nothing is mended.

START 2, the count: NO_COLOR=1 TMPDIR=/dev/shm/men_builder-b6106/b7910/tmp timeout 360 npx vitest run tests/men.padsin.test.ts
- Seconds: 281 (275.03 to 283.83 on four runs of Dec 12), between 265 and 300; bound 360.
- Writes: its print to /dev/shm/men_builder-b6106/b7910/railcount.cut.txt (about 36 KB, 204 lines on Dec 12); vite's cache under node_modules/.vite (8 MB now, untracked, ignored); temp files under the TMPDIR above. / fell 14 MB while it ran on Dec 12 and came back to the MB after.
- Memory: about 540 MB under the start's reading at its lowest (Dec 12).
- Forecast, 8 in 10: exit 0, 2 passed of 2 (rough, film). Held payments 3 a man. Under the rail's drawn face on a held payment: 0 of 6 in every part, rough and film. Every push: 0 of 131 and 0 of 177. Its MEASURED lines are f7018a58's of Dec 12, 10:17 AM MT (kept print /dev/shm/men_builder-b6106/b7075/railcount.home.txt, 36,059 bytes) with 0 lines differing, times aside: the eight lines out print nothing the count reads, and src/main.ts is not in the count's path.
- Reds by name: none forecast. Any line of the count that differs from the kept print is said with its numbers, not mended. A number other than 0 of 6 is the worse side: stop and mail.
- What it would and would not say: 0 of 6 on a commit whose parent is the joined top, on the rough and film files, in vitest under node. It says nothing of a headset, of the drawn look in a browser, or of T5 and T7. Calling the rail's bar MET or not is the lead's.

GATES, standing: no start under 1,640 MB free on / or of memory, read before each; stop at 1,600; TMPDIR in /dev/shm; one process at a time; nothing else of the tree running (pgrep read before each); the forecast line pushed before each start; each start mailed when it comes home or is cut. Together about 290 s of running, 7 minutes with the reads.
