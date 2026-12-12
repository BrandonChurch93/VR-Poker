# B6903 (2): the 105 scene and world files on the hair trial 443fbe65: bound and forecast, pushed before the run

Written 2:29 AM MT, Dec 12. Root free 1695 MB (MEASURED: df -m /). Nothing of mine runs. The trial stays scratch, named for no join.

## Bound

- The run: every tests/scene.sal.*.test.ts and tests/world.sal.*.test.ts, 105 files (86 unit, 19 browser), the same list, the same tests' tree and
  the same runner as on A and on C (b6792.t.sh, TAG=H), each file alone, one process at a time, unit files first, then the browser files.
- On 443fbe6521aba2396a09a16674133bd33e0223ef + keysend.ts of 7ed25e2f laid in the working tree alone and put back. No test, limit, bar or pin changed.
- No file starts under 1,640 MB free on root; under 1,600 MB vitest is stopped and the run ends. The lowest root read is said.
- Each file's bound: 2,400 s (the runner's own stop; no test's limit touched). A file that ends by that bound alone with no count goes once more,
  alone, at 3,600 s, after the run (B6903 (5)); said in the next mail.
- The whole run's bound: 7,200 s. A file ended from outside is counted; at the second, no further file starts (B6726 (2)).
- A red file I did not forecast, or a file whose row names differ from the third trial's print: mailed when it shows, by name, nothing mended,
  the run goes on (B6818).

## Forecast

J1. 105 files read; 97 exit 0; 8 red, the eight of A and of C: scene.sal.idle-sipcut (4 failed, 2 passed), scene.sal.keys-part (22 failed, 6 passed),
    scene.sal.lip-rim (1 failed, 5 passed), scene.sal.rough-lid-dots-and-crease (2 failed, 1 passed), scene.sal.b2701-iris-lower-arc.browser (2 failed,
    2 passed), scene.sal.lid-rim.browser (1 failed, 1 passed), scene.sal.lower-lip-step.browser (1 failed, 1 passed), world.sal.bodymask (1 failed, 3 passed).
J2. Counts over all files: 473 passed, 34 failed, 12 expected fail.
J3. Files whose row names differ from the third trial's print: 0. Files ended from outside: 0.
J4. Red lines: 33 of 34 to the letter as on C; world.sal.bodymask's line differs (it holds man.ts's sha256, and man.ts is changed).
J5. Cost: 5,872 s (A: 5,872; C: 5,872), give or take 200; so an end near 4:10 AM if the start is 2:31 AM. Root's low 14 to 18 MB under its start.
J6. Where it could fall: a keys-part row that passes on C by less than the hair's sum (0.0165 deg of the fall at the most, nights 14 and 16);
    a browser file's draw time; root. What the run cannot say: how the trial reads in a picture; nothing of B1 (no file of the 105 bars the head's fall).

ADDED 4:27 AM MT, Dec 12, after the run (B6943 (2)); no line above is changed. In J1 the three browser reds are written "2 failed, 2 passed",
"1 failed, 1 passed", "1 failed, 1 passed". That was a slip in my words: on A, on C and on the hair trial their count lines read 2 failed (2),
1 failed (1), 1 failed (1), with no passed row. J2's totals (473, 34, 12) are right as written.
