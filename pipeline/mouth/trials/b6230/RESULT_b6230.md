# B6230: what my two readings of the smile's teeth band row stood on. By file and print, no new run. Written 6:47 AM MT, Dec 11 (the time laid in by the command)

## First, what I must take back
Report 363 and RESULT_b6203.md call the row "red on the tip itself". That word is too wide. Both readings stood on my scratch clone,
which is a SPARSE checkout of the tip, not a whole tree (below). The row is red in that clone, twice, with the same number. Whether it
is red on a whole tree of the tip, I did not read. Between the joiner and me the row is UNKNOWN, as the lead rules. I mend nothing.

## The tree and the hash (MEASURED: chain_base.out, chain_built.out line 1; git's own prints now)
- /dev/shm/c79, a scratch clone in shared memory, HEAD detached at 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5.
- Reading 1 ("base"): status one untracked file, pipeline/mouth/proofb29.mjs; no tracked file changed. The film head a461f884.
- Reading 2 ("built"): the same, with public/assets/men/sal-head.film.glb changed to my scratch refit 6890be1a (5,378,748 B).
- The clone is a partial clone (filter blob:none) with a sparse checkout. Its rules: everything, but NOT pipeline/look/ (bar
  bench/hands_tools/), NOT the folders under audio/, NOT references/ (bar approved/), NOT public/audio/mp3/, NOT public/audio/opus/.
  By the index as it lies now (at d3a519d4, the same rules): 15,358 of 21,415 paths are absent from the working tree; of public's
  3,896 paths 3,162 are absent, all under public/audio; of audio's 3,650, 3,648. src (439), tests (863), tools (430), config (2),
  public/assets (16), public/baked (41), public/faces (658), public/models (18): none absent.
- node_modules in the clone are links to the root clone's node_modules; package-lock.json is the same blob on the tip and on the
  root's branch (311fe9ae). node v20.20.2; the browser is tools/lib/browser.mjs's own find (Playwright's chromium-1255 on this
  machine), headless, --use-gl=angle --use-angle=swiftshader.

## What the dist was built from, and when
There was no standing dist. The test builds its own: tests/faces.sal-smile-teeth-band.test.ts calls frozenSite() of
tools/lib/frozen.mjs, which builds the site from the tree the test runs in (tools/lib/paths.mjs: root is the clone) into out/work/site
of that tree at the first open, without public/, and deletes it when the process ends; public/ is served beside it from the clone's
own public/ (STATED from those files' text). So each reading built from /dev/shm/c79 at 0743e0b4 as it lay:
- reading 1: the test's file ran 6:18:24 AM to 6:20:14 AM MT (the json's own times); exit 1, 111 s;
- reading 2: 6:24:36 AM to 6:26:25 AM MT; exit 1, 110 s.
The built site's hash was not printed by the test and the copies are deleted: UNKNOWN by print. out/work/site is empty now.

## The rough head file in the tree at each reading
public/assets/men/sal-head.rough.glb: git blob f7e0655d1d6983b9ea745dc621edba57651bef6f, 3,397,200 B,
sha256 b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54, the same for both readings.
How I know: I did not hash the file at the time. The status lines printed before each reading show it unchanged against 0743e0b4;
the sha256 above is of the tip's blob, read now; and in both readings head.sal-b4038's row "rough: the record speaks of the pair that
stands" passed against a record that holds b59581fc. The file in the clone reads b59581fc now (the blob is the same at d3a519d4).

## The command (pipeline/mouth/trials/b6203/chain_b6203.sh, line 16), run in /dev/shm/c79
`npx vitest run tests/faces.sal-smile-teeth-band.test.ts --reporter=json --outputFile=/dev/shm/mi/b6203/<base|built>/faces.sal-smile-teeth-band.json`
One file alone, one process at a time; load 1.16 before reading 1 and 1.13 before reading 2.

## What was read (the two json files, the same words in both)
1 row, failed: "Sal rough smile upper-teeth / pupils' distance: expected 0.0558 to be greater than or equal to 0.071", at the test's
line 157. That is the row's first check; the three after it (film's distance, both shares) were not reached: UNKNOWN in my readings.

## What I cannot rule out, by name
- The sparse tree. The test asks the page for `?mode=capture&preset=night.first&line=F1.03...`. Whether that page asks for a file
  under public/audio, and what it draws without it: UNKNOWN. The test prints no list of what was not found.
- Shared memory and this machine's load, against the joiner's build: UNKNOWN.
The same limit lies on every test and draw of B6203: all stood on this sparse clone. (K4), (K5), (K6) compare two files in the SAME
tree, so their side-by-side stands as a side-by-side; a row's red or green in that tree is not by that alone its state on a whole tree.
