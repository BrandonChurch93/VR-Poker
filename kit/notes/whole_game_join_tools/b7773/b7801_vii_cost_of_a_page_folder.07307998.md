# B7801 (5) (vii): the cost of ONE page folder built from 07307998 for the public page

Clock read 10:41:16 AM MT, Dec 14. / free 1,699 MB; /dev/shm free 3,558 MB; MemAvailable 6,272 MB. PAPER ONLY. Nothing built, no test, no browser started, no fetch, nothing pushed but this paper. Each number says where it is read from. A number called FORECAST is not measured for the thing it forecasts.

## First, what stands already (MEASURED)

A page folder built from 07307998cb2eca1b0b812caa47e09c7a6c1c002a stands on my machine now: `/home/user/workspace/VR-Poker/dist`.

- Built Dec 12, 6:33:38 to 6:34:13 AM MT, by `npm run build` in the standing tree at 07307998 with status 0 lines (log /dev/shm/b6986/seq31.log lines 2 and 7: exit 0, 34.29 s). It is the folder my readings of Dec 12 on this hash loaded.
- Its stamp beside it (dist.stamp.json, untracked, never committed): commit 07307998cb2eca1b0b812caa47e09c7a6c1c002a, changes "" (none), index 20930ce12761110fbe392fa4b29fc5f854871fb874e33cc7de5814bb7e5066c8, lobbyStill true, made "Dec 12, 2026, 6:34 AM MT". `sha256sum dist/index.html` now: the same 20930ce1…66c8.
- Every file's time in it is Dec 12, 6:33 or 6:34 AM MT (`find dist -type f -printf` oldest and newest): nothing in it was written since.
- Size: 3,915 files (`find dist -type f | wc -l`), 283.06 MB by bytes (1 MB = 1,000,000), 278 MB by `du -sm`. The build's own print (build.log): "Site: dist/, 3915 files, 283.06 MB of 400 MB"; "Largest file: assets/men/vince-head.film.glb, 9.99 MB of 10 MB"; "The page and the code it asks for at once: 4.73 MB of 25 MB".
- By kind: glb 24 files 102.8 MB; mp3 946 files 48.9 MB; ogg 946 files 39.9 MB; bin 8 files 39.9 MB; webp 40 files 25.0 MB; json 1,940 files 14.9 MB; png 6 files 6.7 MB; js 2 files 4.7 MB.
- `node tools/hostcheck.mjs --skip-build --strict` on it, Dec 12, 6:34:23 to 6:34:41 AM: exit 0, 18.21 s (seq31.log line 9; hostcheck.log: the whole site, the largest file and the hosted limit each PASS).
- So if this folder is taken, a build costs 0 s, 0 MB of memory and 0 MB of disk: only the sending is left. Whether a folder built on Dec 12 in the tree of record is the one for the public page is the lead's to rule.

## A new build, if one is wanted (FORECAST from the one reading held)

- What runs: `npm run build` = `node tools/build.mjs`: the config check, vite's build, the packing of faces and audio, then ONE headless browser started inside the build to take the lobby still (tools/build.mjs lines 53 and 82; off only with VRP_SKIP_LOBBY_STILL=1, and then the build's own check of the still is off too). B7801 grants no browser start: a build is a browser start.
- Seconds: FORECAST 34.3 s (the reading of Dec 12 on this hash: 34.29 s). Bound at 1.5 times: 51.4 s. MISS to weigh it by: today's type check took 3.0 times its Dec 12 reading.
- Where it writes: `dist/` in the tree it runs in; tools/build.mjs has no way to name another folder (MEASURED by its text: `at("dist")`; vite.config.ts line 312 `outDir: "dist"`, line 313 `emptyOutDir: true`).
- MB under /: FORECAST 0 MB more at the end, in the standing tree: the 278 MB that stand there are emptied and written again. The low of / while it runs: FORECAST 1,699 MB, not under it (the folder is emptied first). On Dec 12 the tip's folder was moved to /dev/shm first and / fell by 278 MB (2,034 to 1,756 MB).
- MB in /dev/shm: 0 MB for a build in the standing tree.
- A build outside the standing tree (written out of git into /dev/shm as the type check was): it needs src, config, public (223 MB), script, sound, tools, the names in references/approved and audio/music/source: over 500 MB in /dev/shm and the folder's 283 MB more. No gain while the standing tree is at 07307998 with status 0. Not forecast further.
- Memory: UNKNOWN. I hold no reading of the build's memory. It would be read as the type check's was (MemAvailable 4 times a second, the processes' resident memory summed). For scale only, MEASURED today: the type check's highest was 1,549 MB with MemAvailable never under 4,718 MB; a build also runs a browser.
- The folder a new build would give: FORECAST 3,915 files, 283.06 MB, as on Dec 12 (the same commit). Whether it is the same byte for byte: UNKNOWN (the lobby still is drawn anew).

## How the bytes would reach the lead with / never under 1,600 MB (FORECAST; none made)

- Dec 7, MEASURED now over GitHub's API as text (outside the repo, no object brought): branch `agent/page-built-d7bdc50f4`, commit 23d02fd39ffc94e810352683c848c982ef1d902b, 0 parents, Dec 7, 6:23:06 AM MT, "Built public-page folder from d7bdc50f4 (B2516 (2))"; 3,655 files, 240.56 MB, the folder's own content at the branch's root (assets, audio, baked, faces, models, index.html).
- The same way now, all outside /:
  1. a bare store in /dev/shm with my repo's objects as its alternate; its index in /dev/shm; its work tree set to the folder `dist`;
  2. `git add -A`, `git write-tree`, `git commit-tree` with no parent (author Brandon Church, the trailer once);
  3. `git push origin <commit>:refs/heads/<a branch of mine the lead names>`. Not main. No force.
- What that writes: MEASURED by `git hash-object` on the 3,915 files (no object written, 1.11 s): 3,899 files, 238.1 MB, are byte for byte files of the tree of 07307998 already (what the build copies from public/); 16 files, 45.0 MB, are new (by name: 7 of the 8 audio packs 35.4 MB; the page's code assets/index-COc4IE9L.js 4.72 MB and sw.js; 5 json of the packs and the still 3.2 MB; lobby-still.png 1.63 MB; index.html). So the store gets 16 files and the trees: FORECAST at most 46 MB in /dev/shm, 0 MB under /.
- What the push sends: FORECAST at most about 46 MB if git leaves out what the remote already holds under 07307998 (STATED: that is how a push counts; not measured for this); at the worst the whole 283 MB. Seconds of the push: UNKNOWN.
- Limits (rule 8): the largest file is 9.99 MB, under 10 MB and under 50 MB.
- 3,010 of the 3,915 files (150.6 MB) are byte for byte in the Dec 7 branch too.
- On the lead's side (STATED, his machine is not read by me): a fetch of that one commit brings the 16 new files if his repo holds 07307998, and the folder checked out is 283 MB on his disk.
- The stamp (dist.stamp.json) lies beside the folder, not in it: it does not travel in the branch. The commit's message would carry the commit, the index's sha256 and the build's time.

## What stands UNKNOWN or is not read here

- Memory of a build; seconds of a push; whether a second build is byte-same.
- Whether the page as built on Dec 12 plays in a browser or a headset as Brandon would open it: not read by me today. My readings of Dec 12 on this folder are tests on this machine (4 cores, SwiftShader, headless Chrome, no headset); the reload file's two red rows stand red by name (B6322).
- Where the public page is served from and who publishes it: not mine.
- Nothing named, offered or laid. No bar MET.
