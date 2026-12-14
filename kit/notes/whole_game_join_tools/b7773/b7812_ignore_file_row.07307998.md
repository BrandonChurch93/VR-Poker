# The ignore file's row, read at 07307998 (the row my paper of 10:58 AM left NOT READ)

Written 2:10:19 PM MT, Dec 14. Own notes, on paper (B7812 (6)). Files read in the standing tree at
07307998cb2eca1b0b812caa47e09c7a6c1c002a (status 0) and in /dev/shm. No build, no browser start, no fetch, no test.

## MISS of mine, first

In `b7801_publish_by_the_kit.07307998.md` I wrote the `.vercelignore` row as NOT READ. It is read here.

## What the kit says (MEASURED, by `sed -n 82p` and `rg -n`)

- kit/09-QA-GAUNTLET.md line 82: "`npm run hostcheck`: inside `budgets.site`; no shipped file over `repo.hostedFileMaxMb`; nothing listed in `.vercelignore` is in `dist/`."
- kit/09-QA-GAUNTLET.md line 83 and kit/shared/HOUSE-RULES.md line 90: the deploy check is a build "with the ignore file applied", its folder rules starting with a slash, and Vercel's status read for the pushed commit.
- kit/05-ARCHITECTURE.md line 174: `vercel.json` names the build command and the output folder; `.vercelignore` lists what must not ship.

## The two files (MEASURED)

- `.vercelignore`: 18 lines (`wc -l`, 1 file) = 3 comment lines + 15 rules (`grep -vc '^#'` = 15). 13 rules start with a slash (`grep -c '^/'` = 13): /kit/, /tests/, /pipeline/, /out/, /deliver/, /dist/, /references/drafts/, /references/cache/, /.tools/, /.vercel/, /node_modules/, /AGENTS.md, /FILMING.md. 2 do not: *.blend, *.blend1. sha256 ca902eb312b285eb4c26578dd2c2d708683823d7ac5dc67c2d85932fc341bf2c. Last changed in d46c9173ada22f7dce20cf671930c4f4955bc1bf, Dec 2.
- `vercel.json`: installCommand "npm ci", buildCommand "npm run build", outputDirectory "dist", framework null. sha256 f011e33f640af8fdd3cf145a09338808f390883769790142a9151396f44a5e13. Same last commit.

## What hostcheck prints against what the kit says it reads (MEASURED)

- The held hostcheck log of Dec 12 (/dev/shm/b6986/hostcheck.log, 16 lines, 1 file): 13 PASS lines and 2 NOTE lines and the total. None of the 13 names the ignore file. The nearest: "no shipped file over the hosted limit" and "the deploy settings leave the headset permission alone: vercel.json sets no Permissions-Policy header".
- `tools/hostcheck.mjs` (423 lines, 1 file): `rg -c -i vercelignore` prints nothing, so 0 lines name the ignore file. In `tools`, `tests`, `src`: `rg -l -i vercelignore | wc -l` = 0 files.
- So the third thing line 82 gives to hostcheck, "nothing listed in `.vercelignore` is in `dist/`", is read by no line of hostcheck at 07307998. "13 of 13" does not carry it.

## The row read by hand on the folder of Dec 12 (MEASURED)

- `find dist -type f | wc -l` = 3,915 files. Top names in dist (`ls -A dist`, 10 names): assets, audio, baked, faces, index.html, lobby-still.json, lobby-still.png, models, packs, sw.js.
- None of the 13 slash rules' names is a top name in dist (loop over the names, 0 found).
- `find dist -type f \( -name '*.blend' -o -name '*.blend1' -o -name AGENTS.md -o -name FILMING.md \) | wc -l` = 0 files.
- The same 3,915 files are the page branch agent/page-built-07307998c at 0e46adbc9eb78e2746c169167e8841f935b98548 (record `b7812_page_branch.07307998.md`).
- This is a reading by hand, by me, of a folder: it is not hostcheck's, and no bar is called MET by it.

## UNKNOWN

- A build "with the ignore file applied" (line 83, HOUSE-RULES line 90): not made by me; no build is granted. The folder of Dec 12 was built in the whole tree.
- Vercel's status for any pushed commit: not read. Whether a project is connected: UNKNOWN to me.
- Whether the kit means hostcheck to gain the line or line 82 to lose the words: NOT RULED; not mine (tools and kit text are not mine to mend, B4783 (6)).

Nothing asked.
