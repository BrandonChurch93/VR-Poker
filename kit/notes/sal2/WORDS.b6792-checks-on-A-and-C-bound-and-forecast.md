# B6792 (1): the scene and world checks on the fourth trial A (55460d3f) and on C (33cc73f1): bound and forecast, pushed before the run

Written 10:27 PM MT, Dec 11. Root free 1696 MB (MEASURED: df -m /). Nothing of mine runs as this is written. Nothing is offered.

## Bound, in words

- What runs: every tests/scene.sal.*.test.ts and tests/world.sal.*.test.ts, 105 files (86 unit, 19 browser, those in BROWSER_TESTS of vite.config.ts),
  each file alone, one process: timeout 2400 npx vitest run <file> --reporter=verbose, with FACES_BODY_DIR and FACES_HEAD_DIR = public/assets/men.
  First all 105 on A, then all 105 on C. The runner is /dev/shm/b6262/b6792.t.sh (b6681.t.sh with the three things named below added).
- The list and the tests are the third trial's: MEASURED (git ls-tree -r <commit> tests vite.config.ts | sha256sum) one sum, a7a27c74a21b, on ff957454,
  55460d3f and 33cc73f1. The trials differ in src/scenes/sal/built/man.ts and keys.ts alone.
- As on every run of mine on a trial: keysend.ts of 7ed25e2f is laid in the working tree alone for the run and put back; no source is changed.
- No test's limit, bar, pin or row is changed; no expected-fail mark is added; the 2,400 s is the runner's own stop, not a test's.
- Root: no file starts under 1,640 MB; under 1,600 MB vitest is stopped and the run ends; then I mail.
- A file ended from outside (exit 143 or 137 with no count line): the first is noted and the run goes on; at the second no further file starts
  and I mail at once (B6726 (2)). DEFAULT I TAKE: a file so ended once is run a second time alone after the others, the same command, as B6723 ruled
  for the third trial's.
- C does not start if A ended on a stop.
- After each file its rows' names and marks are laid beside the third trial's print of the same file (prints/b6681): a file whose rows differ is
  written to turned.txt as it shows. A row red here and green on the third trial: mailed at once by name, nothing mended, the run goes on
  (DEFAULT I TAKE: reading on is no change). The red rows' own lines are compared at the end, not in the run.
- While they run nothing else of mine runs.

## Forecast

K1. On A and on C alike: 97 files exit 0 and 8 files red by a row, the third trial's eight by name: scene.sal.idle-sipcut (4 failed, 2 passed),
    scene.sal.keys-part (22 failed, 6 passed), scene.sal.lip-rim (1 failed, 5 passed), scene.sal.rough-lid-dots-and-crease (2 failed, 1 passed),
    scene.sal.b2701-iris-lower-arc.browser (2 failed of 2), scene.sal.lid-rim.browser (1 failed of 1), scene.sal.lower-lip-step.browser (1 failed
    of 1), world.sal.bodymask (1 failed, 3 passed). 34 red rows on each, the same 34 names.
K2. Rows red on a trial and green on the third: 0. Rows green on a trial and red on the third: 0. Files whose rows' names differ: 0.
K3. Row (i) of keys-part: green on nights 3 and 7 alone, as it stands, on both.
K4. The red rows' lines: the same to the letter as the third trial's but for world.sal.bodymask's (it holds the tree's sha256 of man.ts, another on
    each build) and, if any, digits of a row that reads the head bone (the head bone's step differs from the third trial's by up to 0.60 mm).
K5. Where K1 and K2 are most likely to fall, by name, since these files read the keys' part or the head by whole steps: scene.sal.headsteps,
    scene.sal.head-slice, scene.sal.body-wholestep, scene.sal.slice-keys, scene.sal.keys-part. I forecast no row of them turns; which of their rows
    read the face's pitch inside the keys' part I have NOT READ by file.
K6. What the run cannot say: no file of the 105 bars the head's fall, the 2.0 deg a whole step or the carry; those stand by the unit read alone.
K7. Cost: about 6,100 s a trial (the third trial's files summed to 6,099 s; the longest tests/scene.sal.eye-glint.browser.test.ts, 551 s), about
    12,200 s both, one after the other: A ends about 12:12 AM, C about 1:55 AM. Root before 1696; low about 1,668 (the third trial's run fell 28 MB
    from its start); nothing under 1,640.
K8. tests/scene.sal.serve.test.ts was ended from outside once on the third trial (exit 143 after 3 s; who sent it UNKNOWN). Whether it is again: UNKNOWN.

## ADDED 10:33 PM MT (B6795 (2), which crossed the start)

- MISS: the run started at 10:27:25 PM on the bound above (no start under 1,640 MB). B6795 (sent 10:28 PM) rules 1,650. The runner is not edited
  while it runs. From 10:32:10 PM a watcher (/dev/shm/b6792/watch1650.sh) reads root every second and at the first read under 1,650 lays the
  runner's own stop mark, so no further file starts. Stricter than ruled: any read under 1,650, not only one before a start. Between 10:27:25 and
  10:32:10 PM root's low was 1,681 (MEASURED: the runner's low file), so no file started under 1,650.
- Root as the run began: 1,696 MB. Root at 10:32 PM: 1,681.
- Files that open a page: the 19 browser files of BROWSER_TESTS, each alone, one page at a time, after the 86 unit files of each trial; on the third
  trial their seconds summed to 2819 s. The 86 unit files open no page. By name they are the files ending .browser.test.ts in the list plus those
  named in browser.txt (prints/b6681).

## ADDED 10:46 PM MT (B6809)

- B6809 takes B6795's 1,650 back: the start floor is 1,640 MB, the stop 1,600, as the runner holds them. The watcher was ended by me at 10:42:19 PM;
  it laid no mark (MEASURED: no STOPPED file in A or C; the state's line). Root's low from the start to 10:46 PM: 1,681.
- At 10:46 PM: 21 of 105 files read on A, exit 0 on all, each file's rows and marks the same as the third trial's print.
