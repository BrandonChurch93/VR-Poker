# WORDS FIRST, 12:19 AM MT Dec 11 (B6075 (4)(c)): every other scene.sal.* and world.sal.* file on the mended join, each alone

What is run: the 104 files named tests/scene.sal.*.test.ts and tests/world.sal.*.test.ts on c2ad106d (the keys-part file is
read already, paper 17.1; the two helpers hold no rows), on the mended join (c2ad106d with keysend.ts of 7ed25e2f laid over in
the working tree alone). Each file alone by its whole name, `npx vitest run tests/<file>`: vite.config.ts then puts a file of
its browser list (BROWSER_TESTS, 19 of the 104) into the project browser and every other into the project unit. One process and
one page at a time. Disk before and after each; under 1,400 MB nothing starts. The files of the unit project go first.
Then, in the same run: every file that ended with an exit other than 0 is read once more, alone, on the unmended join (6a6963ec
with the same lay-over), so that beside each red stands a measured before and none rests on a kept log.
Runner: kit/notes/sal2/scratch/b6075.c.sh. It holds one guard of its own, `timeout 2400` seconds a file, against a run that
never ends; that is the runner's, not a test's limit, and a file it stops is said by name as NOT READ. No source file is
changed; no test is added, changed, skipped or loosened; no bar moves.

FORECAST, written before the run:
- The mend turns no row: every file's exit and count are the same on both joins, and every red row on the mended join is red by
  the same name on the unmended join.
- There will be red files, and I name no count: this join stands on a484f8f5, closed NOT MET, so rows of
  tests/scene.sal.body-wholestep and tests/world.sal.bodymask may read red; tests/scene.sal.idle-sipcut row 1 is red by name
  (mine); the reds under Sal's head's builder may read red. Which files those are on this join is UNKNOWN to me before the run.
- By files (paper 17.2) the line can change a night only where the dealer wins the keys' hand ("take the keys" behind "pull in
  the pot") or where a waiting "look at his cards" of his falls due on the step of night_ended. A file that plays neither cannot
  be touched by it. A file that judges milliseconds measured on this machine (tests/scene.sal.draw-cost and its like) can turn
  on either join for a reason that is not the mend; if one differs between the joins it is read a third time before a word is
  said of it.
- If the forecast fails anywhere, that is said first.

Nothing is named, offered or laid by this read. c2ad106d stays on its branch until the lead rules.
