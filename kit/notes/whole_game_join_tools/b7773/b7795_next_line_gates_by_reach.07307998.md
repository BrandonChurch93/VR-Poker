# B7795 (5), next open thing of my notes: the gates of the next line in seconds, by the files that name each changed file and by the files that reach it

On 07307998cb2eca1b0b812caa47e09c7a6c1c002a. PAPER ONLY. Nothing run: no test, no type check, no fetch, no checkout, no merge, no lay; the tip not moved. A reading of text and of a record already held.

## What it closes

Two points left open in my own paper `kit/notes/whole_game_join_tools/b6986/next_line_order.b7211.md` (Dec 12): "the 18 files' time, which I have not summed" and "files that reach it through another file are not counted".

## How read (MEASURED unless marked)

- Import lines read as text (`from "…"`, `import(…)`, `require(…)`) in the standing tree at 07307998, status 0 lines: 1,721 code files under src, tests, tools, pipeline; 839 files `tests/*.test.ts`. Lists read from vite.config.ts: browser 83, nights 30. Script beside this paper: `b7795_gates.py`; rows `b7795_gates.json`.
- Seconds: from the held record of my unit whole on 07307998 (Dec 12, 9:16:02 AM to 1:25:13 PM MT, 14,951 s by the clock; `b6986/unit_whole.07307998.json.gz`, 728 files, 6,329 rows), each file's end less its start. The 728 sum to 14,148 s. It holds no browser file and no nights file.
- The changed files of each link are those of the paper of B7795 (4) (ii): commit 3165efa7c33cd291c3122f1fddf3a3e9b93c995f.

## By link

| link | changed | test files that NAME it | of them unit / nights / browser | in the unit whole: files, seconds | test files that REACH it | of them unit / nights / browser | in the unit whole: files, seconds |
|---|---|---|---|---|---|---|---|
| 72216020 the second table's | src/scenes/table/draw.ts | 17 | 16 / 1 / 0 | 16, 217 s | 376 | 340 / 27 / 9 | 340, 13,112 s |
| de06a74e the men's | src/scenes/men/reach.ts | 12 | 12 / 0 / 0 | 12, 3,401 s | 507 | 468 / 27 / 12 | 468, 13,520 s |
| ff16c96a Sal's scene's | src/scenes/sal/built/man.ts, src/scenes/sal/built/wrist.ts | 59 | 51 / 7 / 1 | 51, 2,710 s | 498 | 459 / 27 / 12 | 459, 13,477 s |

- All three together, counted once: name 87 files, 79 of them in the unit whole, 6,327 s. Reach 507 files, 468 in the unit whole, 13,520 s of its 14,148 s.
- Longest files that name each: 72216020: tests/table.shopdraws 42.5 s, tests/table.dynamics 36.9 s. de06a74e: tests/men.headdrawn 924.1 s, tests/men.moneyhand 474.0 s, tests/men.joinread 441.3 s, tests/men.wrists60 396.1 s. ff16c96a: tests/scene.sal.body-wholestep 398.4 s, tests/men.salglassbetween 393.1 s, tests/men.salholdstands 318.1 s.
- Red files of the unit whole (9 files, 25 rows, by its record) among them. That name a changed file: tests/scene.sal.idle-sipcut (ff16c96a). That reach one: tests/men.pacestep and tests/scene.sal.idle-sipcut (all three links); tests/faces.head.vince (de06a74e, ff16c96a); tests/scene.donnie.mouth-inside (de06a74e).

## What the numbers give, for the lead to rule from (I choose nothing)

- By the files that NAME the change, a link's own unit gate would be: 72216020 217 s (bound at 1.5: 326 s); de06a74e 3,401 s (bound 5,101 s) and its new file; ff16c96a 2,710 s (bound 4,065 s). Sum 6,327 s.
- By the files that REACH the change, each link is near the whole unit run (13,112 s, 13,520 s, 13,477 s of 14,148 s). By reach, a unit whole after each link is three runs of about 14,951 s; one after the three reads the same files once.
- The nights' and the browser files that name or reach a change are not in these seconds: 72216020 1 nights file names it (tests/scene.sal.serve); ff16c96a 7 nights and 1 browser (tests/scene.sal.collar.browser). Their seconds are in the nights' groups of my Dec 12 paper (shop, table and world 219.50 s; men 619.27 s; scene 941.09 s).

## MISSES of mine in the Dec 12 paper, found here

- It said "the 18 unit files that name scenes/table/draw". Of the 18, 1 is a helper and no test (tests/table.helpers.ts) and 1 is a nights file: 16 unit test files.
- It said "the 13 unit files that name scenes/men/reach". 1 is a helper (tests/men.reach.helpers.ts): 12 unit test files.
- It said of the 58 that name scenes/sal/built/man "8 of them browser by name". By the lists: 1 browser and 7 nights; with the 1 that names wrist, 59 = 51 unit, 7 nights, 1 browser.

## UNKNOWN, and what this is not

- This is import lines read as text, not the compiler's own graph. A file read by its path at run time is not counted. Every browser file loads the built page and so reaches every file of src whatever it imports: 83 of 83, not shown in the table.
- The seconds of a file run alone against the same file inside the whole: UNKNOWN.
- tests/men.topuprise.test.ts (new in de06a74e) is not in the tree at 07307998: its seconds UNKNOWN; 5 rows, each with a limit of 300,000 ms (MEASURED Dec 12 by its text).
- No row was read on any of the three. Nothing named, offered or laid. No bar MET.
