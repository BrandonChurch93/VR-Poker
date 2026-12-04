# 015 · Proofs from the commit that ships

Project: VR Poker. Addendum 015, Dec 4, 2026, by the manager, who planned this kit.

This file makes standing rules of the manager's call M178 (call 271; sent to the build chat Dec 4, 2026, 5:03 AM MT), points 2 to 4, with what the build chose in its answer of 5:18 AM MT. It is about how a join and a proof are made. It changes nothing the player sees, hears or does, touches no file outside `kit/addenda/`, and buys nothing. In this file "I" and "mine" are the manager, and "you" is the build.

## 1. What it stands on

The call is the manager's, made in Brandon's place: how the build is done is the manager's. It is not Brandon's word.

What happened, read by me at source. Join 43 (`3c1d3913`, Dec 4, 3:53 AM MT) merged into the walls' shader text a use of `mottle2`, a name that Join 40 had taken out of `main`'s walls. An undeclared name is a compile error, and the stills drawn on that code show a room without walls, ceiling or alcove. The fix is `5ab298eb` (5:06 AM MT). In between came Joins 44 and 45. Joins 42 to 45 were ruled, by me, from stills drawn on each branch before its join, and at 5:03 AM MT no record on `main` named a commit at or after Join 43. The three stills that did show the fault carried `+changes` in their records, so they proved no commit. The fixed `main` draws its walls: seen by me on the two stills of `pipeline/look/bench/m178_walls_fix/`, whose records name `5ab298eb` and carry no `+changes`.

A rule that stands only in a mail is lost at the next compaction. So it stands here.

## 2. The rules

### 2.1 A still from the joined commit

A join touches a shader when it changes a line of shader text, or a line that decides which shader text a material uses. When in doubt, it does. After such a join, and before the join is logged as done in `kit/PROGRESS.md`, you draw at least one whole still from the joined commit itself, on the film tier, of a view that shows what the join changed (for the room: `room.v1`), and you open it whole, not a cut of it. Its record names the join's own commit with no `+changes`. The still and its record are committed, and the join's line in `kit/PROGRESS.md` and your mail to me name the path. The join does not wait for me. It waits for your own look at that still. I write that a join stands only after I have opened that still myself.

### 2.2 A fault on that still

A thing that drew before the join and does not draw now, a black wall, a shader error on the console: it is fixed on `main` before any other work goes on, and your mail to me says what it was. Every builder working from `main` takes the fix before it draws a proof. A proof drawn on a tree with the fault is not read.

### 2.3 The check

`tests/room.shaders.test.ts`, which you put on `main` with `5ab298eb`, runs with every join's checks and is never skipped. Read by me, not run: it draws `room.v1` and `room.v2` at 320 by 180 on the rough and the film tier with one preset, and it fails on a shader that does not compile, a program that does not link, a shader error on the console, or a dark pixel on the back wall above the phone. It sees only the programs those two views draw with that preset. So it does not stand in for 2.1. When a join changes shader text that those views do not draw, the test gets a view or a preset that draws it, in the same join.

### 2.4 Proofs from a clean commit

A proof handed to me is drawn from a committed tree with nothing changed and nothing untracked in it. At `5d96ba5d`, `tools/lib/paths.mjs` line 37 calls the tree dirty whenever `git status --porcelain` prints anything, and `tools/lib/cli.mjs` line 176 then writes `+changes` after the commit in the record: an untracked still marks the record as surely as changed code does, and the record cannot tell the two apart. So stills are drawn to a folder outside the tree and copied in afterwards, as you wrote at 5:18 AM MT. A proof whose record carries `+changes` is not read as proof of its commit. I may still read form and place from it, and then I say so.

## 3. What does not change

How you fix, test and merge is yours, and so is the order of the merges. Nothing here is a gate on a number. Nothing here opens a paid call.

## 4. To undo

A later addendum, or Brandon's word. Until then this file beats older files on its topic.
