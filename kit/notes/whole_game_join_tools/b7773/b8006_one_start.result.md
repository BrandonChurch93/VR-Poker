# B8006 (3): the ONE start, as it fell. Clock read 5:37:38 PM MT, Dec 14
All MEASURED on my machine, software drawing, headless; nothing of a headset. Script b8006_one_start.sh
(sha256 48495fa835d2710e27050825a27a567ba358d0ae6c0cbff50bbcf62dc8a3b53b), pushed first in
6d7e4d41548e1976e71df23d6ab707c365024700; run once, 5:33:52 to 5:36:59 PM MT. No retry. No step 5.
- BEFORE STEP 1: head 07307998, status 0, the approved folder 0 lines and 15 OK, dist 3,915 files; the 4
  files' sha256: index.html 41371e77…, src/core/world.ts fa6a91ca…, src/main.ts 28fd6a51…,
  src/ui/page/page.ts 5d5fb6fc… (whole in the log, l.2). The trap was set before step 1 (script l.35 to
  69 against l.79).
- STEP 1, the diff put in: exit 0, 0.11 s (cap 10 s). The 4 files then: 2f26b746…, ae9bb190…, 88aa4bea…,
  0386cd7f…, the hashes of my made copies.
- THE COMMIT, ONE: f5509995bc7717c6b0d87b4be304499497bc819f on scratch/joiner-b7998-refused-sentence,
  parent 07307998, 4 files, 8 in, 5 out, author Brandon Church, trailer once; pushed (exit 0); HEAD not
  moved; `git diff --quiet <commit>` exit 0 (the folder was the commit). 2.34 s. Not offered, not laid.
- STEP 2, `timeout -k 3 30 npx tsc --noEmit`: exit 0, 9.30 s, 0 lines printed; least memory 4,898 MB,
  / 1,689 MB.
- STEP 3, tests/copy.seated.test.ts (unit): exit 0, 23.98 s (cap 60 s); 3 rows, 3 green, 0 red (the
  file 20.53 s); least memory 5,905 MB, / 1,689 MB.
- STEP 4, tests/page.test.ts (browser): exit 0, 133.35 s (cap 600 s; not cut); 16 rows, 16 green, 0 red
  (the file 131.49 s; the longest row 71.12 s, B2353 (2) frozen tick 0); least memory 4,366 MB, /
  1,689 MB; 0 chrome and 0 test runs after.
- STEP 6, the diff taken out by the trap: exit 0, 0.11 s. AFTER: the 4 files' sha256 as before step 1;
  status 0 lines; head 07307998cb2eca1b0b812caa47e09c7a6c1c002a; dist 3,915 files, the same sum
  (4fbe4b64…) as at the begin; / 1,689 MB; 0 chrome, 0 test runs. Read again by me after the end: the
  same; chain pid 26565 and vite pid 1382 alive; both tops at 07307998.
- AGAINST MY FORECAST: all MET (step 2 forecast 8 to 12 s: 9.30; step 3 8 to 30 s: 23.98; step 4 120 to
  240 s: 133.35, memory over 3,500 MB: 4,366; / not under 1,660: 1,689).
- WHAT IT TELLS: with the 8 lines in, the type check is quiet and the 19 rows of these two files stay
  green. WHAT IT DOES NOT TELL: that the sentence is drawn. No row of either file hands the page an
  answer with sessionRefused, and none makes a session be refused in src/main.ts; where the panel lies
  and what is seen: UNKNOWN till the still's sitting. A headset: UNKNOWN.
- WRITTEN OUTSIDE /dev/shm, it stays as it lies (list: b8006_one_start.wrote.txt): the commit's 10
  objects and 4 ref files in the standing clone's .git; 3 npm logs; node_modules/.vite/vitest/…/
  results.json; Chrome's Crash Reports/settings.dat and a dconf file under /home/user; 3 files of the
  machine's own (asi_exec, two under /tmp). The standing clone now holds the local branch
  scratch/joiner-b7998-refused-sentence beside its detached HEAD.
- Files beside this: b8006_one_start.log (the script's log), .rows.print.txt, .step3.json, .step4.json.
