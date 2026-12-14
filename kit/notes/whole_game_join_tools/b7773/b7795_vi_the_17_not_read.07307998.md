# B7795 (vi): the 17 NOT READ, by name and owner, and the least fetch that would read each

On the line's tip 07307998cb2eca1b0b812caa47e09c7a6c1c002a. Paper only. NONE MADE: no git fetch, no checkout, no merge, no lay, no type check, no test; the tip not moved.

## How this was read (MEASURED unless marked)

- Nothing was fetched by git and no object was brought. Each of the 17 was read over GitHub's API as text only: `gh api repos/BrandonChurch93/VR-Poker/compare/07307998...<sha>?per_page=1` (commits ahead, behind, common commit) and `gh api .../git/trees/<sha>?recursive=1` (every path of the top's tree with its blob sha and size). 17 tops, 2 calls each = 34 calls in 63 s, then 17 more for the trees' own count in 34 s. None of the 17 tree lists came back cut short (`truncated` false, 17 of 17).
- Held or not held: `git cat-file --batch-check` in the standing repo with `/dev/shm/b7211/objects` as alternate. It reads; it writes no object.
- This is a reading from outside the repo (B6519 (2)): NOT a reading of record. The MB below are sizes of files as GitHub lists them, not packed; a fetch packs them, so the wire is at or under these for the blobs, plus commits and trees whose bytes the API does not give (UNKNOWN).
- Script beside this paper: `b7795_six.py`, `b7795_six_trees.py`; rows `b7795_six.json`, `b7795_six_trees.json`.

## The three sizes of fetch

- A. WHOLE, plain, by the one sha (the only kind made so far, B7211): brings every commit ahead and every file of every such commit that is not held. MEASURED on Dec 14: each of the 17 passed 60 MB and was stopped there; 56f357f0 had drawn 1,259 MB when stopped. Its true size for each: UNKNOWN (over 60 MB).
- B. TOP ONLY, plain, `git fetch --depth 1 origin <sha>` into a store apart in /dev/shm: brings the one commit, its trees not held, and its files not held. No filter. Columns `files not held` and `MB` below are its upper size. With the common commit named by hand (`git merge-tree --write-tree --merge-base=<common> 07307998 <sha>`, git here is 2.53.0) it would give the conflict reading without the history. The common commit of all 17 is HELD here (17 of 17). NOT TRIED: whether GitHub serves it without the stall the filtered fetch met (120 s, Dec 14) is UNKNOWN. It leaves a `shallow` mark in the store it is made in: never in the standing repo.
- C. LEAST of all, for the conflict reading only: the top's commit and trees not held, plus only the files changed on BOTH sides that are not held (column `both MB`). Plain git cannot ask for chosen files without a filter, and the filter stalled here: by git this is NOT REACHABLE today. By the API, file by file, it is, but that is outside the repo and not of record.

## The 17

Owner is read from the branch's name only (STATED by the name; the builder behind it is UNKNOWN to me). ahead/behind = commits against 07307998. `both` = files changed on both sides since the common commit and differing now (MEASURED from held trees and the API list; this is not a merge: whether they conflict is UNKNOWN). `four` = files changed on the top's side under src, tests, tools, config.

| top | branch | owner | ahead | behind | common | trees not held (of) | files not held (of) | B: MB | of it in the four folders: files, MB | both: files, not held MB | four |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0750577ce27c3b5d239d9c11b98662cb3d61f15e | scratch/mouth_builder_second-merge-0750577ce | scratch/mouth_builder_second | 1,244 | 659 | 0c9c5c51d63e | 13 (1,088) | 2 (24,121) | 0.02 | 0, 0.00 | 1, 0.02 | 11 |
| 09c47f0379b62b155e59069a45d9e599a9a4014b | scratch/mouth_builder_second-cand-upper-shift-09c47f037 | scratch/mouth_builder_second | 1,223 | 2,113 | e9c312cb5aa4 | 7 (913) | 6 (21,104) | 7.43 | 0, 0.00 | 5, 0.02 | 9 |
| 129e0f00cf73662a0148d91b752b046cb54593c9 | agent/head-donnie-second-scratch-film-rim-trial-NOT-TO-LAY | agent/head-donnie-second | 1,857 | 6,504 | fc7c1554e04d | 66 (286) | 2,098 (9,635) | 61.05 | 0, 0.00 | 21, 9.45 | 16 |
| 1b92359e3512e2f15ddeabae89cd70c5fe6dee25 | scratch/mouth_builder_second-merge-1b92359e3 | scratch/mouth_builder_second | 1,245 | 334 | 9752b6f9c16f | 14 (1,123) | 4 (24,725) | 0.05 | 2, 0.03 | 3, 0.05 | 13 |
| 222f131b2ba16f6c1c029f8211703054783559e5 | scratch/mouth_builder_second-tools | scratch/mouth_builder_second | 2,250 | 2,113 | e9c312cb5aa4 | 194 (1,104) | 2,845 (23,971) | 24.06 | 0, 0.00 | 5, 0.00 | 11 |
| 31255c92a241d37842ec890a0a7cb22b8534d8a7 | scratch/donnie_head_second-tools | scratch/donnie_head_second | 1,403 | 6,504 | fc7c1554e04d | 11 (234) | 736 (8,274) | 45.35 | 0, 0.00 | 21, 0.00 | 16 |
| 54759ee6f60b94675cc4f080f1b34e30399a639c | agent/head-donnie-second-trial-c1 | agent/head-donnie-second | 1,270 | 6,504 | fc7c1554e04d | 9 (229) | 282 (7,818) | 8.31 | 0, 0.00 | 21, 3.39 | 16 |
| 56f357f0eac945c46459048d9a3ff6867a59e19c | agent/head-donnie-second-scratch-film-b6609-normals-NOT-FITTED-NOT-TO-LAY | agent/head-donnie-second | 2,317 | 6,504 | fc7c1554e04d | 72 (295) | 2,732 (10,270) | 70.93 | 0, 0.00 | 21, 0.00 | 16 |
| 7a14db9b1a94e3adbc1643dd32049cbab676f6a4 | agent/head-donnie-second-trial-d1 | agent/head-donnie-second | 1,283 | 6,504 | fc7c1554e04d | 9 (229) | 334 (7,870) | 8.57 | 0, 0.00 | 21, 3.37 | 16 |
| 8ed771c62574b52f2ee85bdf4a5de0816799cd39 | scratch/mouth_builder_second-merge-8ed771c62 | scratch/mouth_builder_second | 1,246 | 218 | ce45fe8e27ff | 14 (1,123) | 3 (24,810) | 0.03 | 2, 0.03 | 3, 0.03 | 13 |
| a0db382f66d9e2bbaceb5a8be43adfe2a71edd10 | scratch/mouth_builder_second-cand-edgebackin-a0db382f6 | scratch/mouth_builder_second | 1,222 | 2,113 | e9c312cb5aa4 | 7 (913) | 9 (21,104) | 10.77 | 0, 0.00 | 6, 3.36 | 9 |
| bea092983427cfab46cec87b333703cd4b61d8cc | agent/mouth-inside-trials | agent/mouth-inside | 1,141 | 4,397 | 8cc14861d400 | 339 (931) | 3,729 (18,756) | 49.01 | 0, 0.00 | 18, 11.21 | 1 |
| cc73b15b901612e4e4d1ef896ce3d3dc04365922 | scratch/mouth_builder_second-trial-kw-cc73b15b9 | scratch/mouth_builder_second | 138 | 2,113 | e9c312cb5aa4 | 8 (858) | 7 (18,300) | 10.76 | 1, 0.03 | 5, 3.34 | 8 |
| d417d26cd32f1e5c6e56fb11e0e04d04e877abb8 | scratch/mouth_builder_second-merge-d417d26cd | scratch/mouth_builder_second | 1,246 | 334 | 9752b6f9c16f | 14 (1,123) | 4 (24,725) | 0.05 | 2, 0.03 | 3, 0.05 | 13 |
| dbbbfa6ae026e7aca7e655d71f67c82d9621e1a3 | agent/head-donnie-second-scratch-film-ears-sixth-rule-NOT-TO-LAY | agent/head-donnie-second | 1,836 | 6,504 | fc7c1554e04d | 58 (278) | 2,016 (9,553) | 59.59 | 0, 0.00 | 21, 9.45 | 16 |
| ed578de5ab8ce09c9d0d70f14742962a6a9d10c9 | agent/mouth-second-trial-rough-1e80142c | agent/mouth-second | 92 | 2,706 | 2e3f4fe7c4ed | 6 (822) | 2 (16,916) | 3.33 | 0, 0.00 | 12, 3.33 | 10 |
| f2e2a604146634791105b33e113c0a5f57170b7c | agent/head-donnie-trial-rough-1e80142c | agent/head-donnie | 803 | 6,504 | fc7c1554e04d | 7 (225) | 2 (7,185) | 6.76 | 0, 0.00 | 21, 3.38 | 16 |

- Sum of column B over the 17: 366.1 MB. Counted once where two tops share a file: 9,217 files, 237.5 MB (one store for all 17).
- Under 1 MB by B: 4 (0750577c, 1b92359e, 8ed771c6, d417d26c). 1 to 20 MB: 7 (09c47f03, 54759ee6, 7a14db9b, a0db382f, cc73b15b, ed578de5, f2e2a604). Over 20 MB: 6 (129e0f00, 222f131b, 31255c92, 56f357f0, bea09298, dbbbfa6a).
- Largest file not held, per top:
  0750577ce27c: vite.config.ts (0.00 MB)
  09c47f0379b6: public/assets/men/donnie-head.film.glb (7.40 MB)
  129e0f00cf73: public/assets/men/donnie-head.film.glb (9.50 MB)
  1b92359e3512: vite.config.ts (0.00 MB)
  222f131b2ba1: kit/notes/second-mouth-scratch/dec9-morning/b5731/st/mn1b_film_laugh_seat70.png (2.00 MB)
  31255c92a241: pipeline/heads/donnie/tripo/second_builder/scratch_pushed_by_b5156_not_proofs/fs1_stills/h1bS.rough.laugh.70.png (2.00 MB)
  54759ee6f60b: public/assets/men/donnie-head.rough.glb (3.40 MB)
  56f357f0eac9: pipeline/heads/donnie/tripo/second_builder/scratch_b6609/donnie-head.film.b6609.scratch.glb (9.50 MB)
  7a14db9b1a94: public/assets/men/donnie-head.rough.glb (3.40 MB)
  8ed771c62574: src/scenes/men/holds.measured.json (0.00 MB)
  a0db382f66d9: public/assets/men/donnie-head.film.glb (7.40 MB)
  bea092983427: pipeline/mouth/trials/b4787/vre/pair/vince-head.film.glb (8.10 MB)
  cc73b15b9016: public/assets/men/donnie-head.film.glb (7.40 MB)
  d417d26cd32f: vite.config.ts (0.00 MB)
  dbbbfa6ae026: public/assets/men/donnie-head.film.glb (9.50 MB)
  ed578de5ab8c: public/assets/men/donnie-head.rough.glb (3.30 MB)
  f2e2a6041466: pipeline/heads/donnie/tripo/donnie-head.rough.glb (3.40 MB)

## What stands UNKNOWN

- The packed size on the wire of B for each, and whether B is served at all.
- The size of A for each, past 60 MB.
- Whether any of the 17 lays without conflict: none read by git; `both` is a count of files, not a merge.
- 7 of the 17 carry head-donnie or donnie_head in the name (129e0f00, 31255c92, 54759ee6, 56f357f0, 7a14db9b, dbbbfa6a, f2e2a604; `grep -c` on the list of 17 gives 7); 3 of the 17 say NOT-TO-LAY in the name. B2458 stands: none is merged by me. A reading is not a merge; whether they are read at all is the lead's.

Nothing named, offered or laid. No bar MET.
