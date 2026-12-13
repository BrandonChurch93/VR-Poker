# B7344 (4): way A, the type check and the 11 files in ONE start; forecast by file, pushed first. 7:06 PM MT, Dec 12, 2026

THE COMMIT TO COME: one scratch commit over ed2cf91d on agent/sal2-laugh-ease-a-trial, one file,
src/scenes/sal/built/man.ts: the block's comment set right (4 comment lines out, 6 in), no other line.
GUARD, my paper stands: the second pin's print line is not in a commit of a tree and cannot be: the scratch test file
is in no tree (it is a print on this notes branch, laid in tests/ only for a start). The line is given back in the
scratch file itself, pushed with this paper as kit/notes/sal2/prints/b7344/zz.sal2.b7343.scratch.test.ts.txt; the
scratch file is NOT RUN in this start.

THE START (runner /dev/shm/b7344/run7.sh; one process at a time; floors 1,640 MB to start on root and memory, stop
under 1,600): npx tsc --noEmit (most 120 s), then, each by itself with FACES dirs set, npx vitest run
tests/<file>.test.ts --project unit: scene.sal.laugh-stop-headstep, men.laughover, men.laughstop-headstep,
faces.sal-laugh-pitch-ease, men.rowact, men.actlaugh, men.laughsaid, men.breathrow, scene.sal.joined,
scene.sal.head-slice, men.laughbuild. Whole bound 585 s; a file not begun 20 s before it is NOT RUN and said so.

FORECAST, BY FILE
W1. tsc exit 0. Why it could be red and is not expected: line 2623 reads s.before.since; the condition before it in
    the same && chain (s.before?.action === "laugh" && s.before.since >= s.lineSince) already reads it so and passed
    tsc on a6f3a7a2.
W2. ROWS EXPECTED RED: NONE. All 11 files exit 0, counts as on a6f3a7a2 (MEASURED there in B7280's start): 4, 9, 1,
    2, 2, 2, 12, 1, 14, 25, 30 passed (102 in all). Why, by file: way A differs from 0743e0b4 only on the drawn steps
    after an action cut a laugh of its row less than 9 drawn steps old, and lays LESS there, never more; it differs
    from a6f3a7a2 only after a cut, and lays NO LESS than a6f3a7a2. The rows that read a size or a step:
    - scene.sal.laugh-stop-headstep (4) and men.laughstop-headstep (1): a laugh the ROW'S BEATS stop (no cut): the
      line's condition asks s.cut === true, so those steps are laid as on 0743e0b4.
    - faces.sal-laugh-pitch-ease (2): the head's step 0.30 rad or under a drawn step (night.first seed 3, ticks
      76532 to 76640, and a made laugh from a downward look): if a cut falls in them the step is smaller than
      0743e0b4's (8.14 against 17.06 deg at 92380 MEASURED), not larger.
    - men.laughover (9), men.laughbuild (30): the men's `over` and its poses; way A calls them as a6f3a7a2 does.
    - scene.sal.joined (14): reads `order` whole; untouched.
    THE ROWS MOST AT RISK, named beforehand: the two of faces.sal-laugh-pitch-ease and the 25 of scene.sal.head-slice,
    should a cut inside a going-in fall in their ticks: a red there I do not forecast and mail by name.
    NOT RUN by me on 0743e0b4: any of the 11; that they pass there is STATED by nobody to me: UNKNOWN.
W3. Seconds: 400 to 470 (tsc 5; the files 13 11 6 22 5 76 69 7 22 59 138 s on a6f3a7a2). Most 585.
W4. Root's least not under 2,085 MB (2,108 now); memory's least not under 3,000 MB.

A READ SAID HERE BEFORE IT IS MADE (B7344 (5), by file; python, of a file and not of stills; before the start, not
beside it): the key times and trunk turns of sal.action.laugh.1, .2 and .3 in public/assets/men/sal-body.rough.glb, to
say whether the steps of 11.48 and 13.11 deg on ticks 18904 and 18920 (drawn steps 7 and 11 of the laugh begun 18876)
can be of laugh.3 alone. Forecast: laugh.3 has its 11.9 deg keys on steps 7 and 11 (MEASURED before); whether laugh.1
or laugh.2 has large keys on both of those steps: UNKNOWN.
Nothing named, offered or laid; no bar, limit or test of record touched; laughs.ts and laughover.ts untouched.
