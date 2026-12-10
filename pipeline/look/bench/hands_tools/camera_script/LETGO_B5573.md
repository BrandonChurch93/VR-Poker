# The hold lets go of a thing the table has taken from the hand (the lead's B5573 (1)). WORDS ONLY, written 8:27 PM MT, Dec 9, before any row and before the line.

Scratch only. Nothing here is named to the join. Base: ad2d9f1ee (the carried base WITHOUT the wrap, which rests by
B5559 (4)).

## What stands today (MEASURED by reading src/hands/system.ts at the base, lines 417 to 421)

A hold ends in the hands' system in three cases only: the input says null or names another thing; a hand that names
nothing opens; or the table's port gives no shape for the held name. The real table's port gives a shape for every
thing whose where is not "away" and not "man". So a thing the table itself has taken out of the hand (its heldBy
null, its where "air" or "table") goes on being named by the hands' slice for as long as the source keeps naming it
or the hand stays shut. STATED by the first table (8:24 PM mail): at the pot's push his table ends the hold on one
tick (heldBy null, where "air") and the piece is on a way from the next tick.

## The one line (ruling B5573 (1), the third choice)

The hold lets go when the held thing's where is no longer "hand" after the hold was whole. "Whole" is read as the
hold's own blend having stood at 1 at the end of the tick before (world.hands[side].gripBlend, already in the slice:
no new state). One line at src/hands/system.ts 420, no other file of src.

## THE ONE CASE THIS TOUCHES FOR A MOUSE AND A CONTROLLER (B5378 (4), kept)

A mouse's, a controller's and a tracked hand's hold are not changed but in this one case: a hold that was whole,
whose thing the table has since taken from the hand (where no longer "hand") while the button stays down or the
hand stays shut. Before: the hands' slice went on naming the thing. After: it reads null on the next tick. A hold
whose thing is where "hand" on every tick after it was whole reads as before, to the last number. What a tracked
hand does stays UNKNOWN (B5363) and is said so: no row here is driven by tracked joints.

## The bars, as words, before any row

- (T1) A scripted hand that names its hold, the hold whole: on tick N the thing is moved from the hand as a table
  does it (heldBy null, where "air"). The script goes on naming it. On tick N + 1 world.hands.right.holds reads null.
- (T2) A mouse's hand with the button held down, the hold whole: the same move on tick N. On tick N + 1 the hold
  reads null.
- (T3) A hand that names nothing and stays shut (the fingers' own input, as a controller's reaches the system), the
  hold whole: the same move on tick N. On tick N + 1 the hold reads null.
- (T4) A hold that is NOT yet whole (blend under 1 at the end of the tick before): the same move does not end it by
  this line. The hold stands on tick N + 1, before the line and after it.
- (T1) to (T3) are seen RED first on the tree as it is, by name; (T4) reads green before and after.
- What the hand does on the ticks after N + 1 (a script that still names the thing, a button still down) is PRINTED
  by the rows and is no bar: STATED by the first table, a name given again on N + 2 would be a new take.
- (b) No other hold moves: the hands' whole group (unit and nights, tests/hands.*) reads the same counts before and
  after, the new rows aside, printed; the whole nights of the player's script (line_ticks, seeds 1987, 2, 5, 9) read
  the same by sha256 before and after.
- (c) On a scratch merge with the first table's pot's piece (agent/blender-table-trial-pothand at
  15e565a9140bccfab68502ddbda9cfa6609daf5b): his three rows of tests/table.pothand.test.ts read 3 of 3, and his five
  nights (night.first, seeds 1, 2, 3, 5, 1987, his tool) read the same sha256 on his tree alone and on the merge.
- (d) B5378 (4) as said above.
- No bar of any other row moves. No test's limit is lengthened. Nothing is named before (a) to (c) are printed.

## Added 8:52 PM MT, Dec 9: what was read (all MEASURED by this unit unless said)

Commits on scratch/hands_unit_twentyfive-letgo: the bars 11a6436033790b310cfeec98a9d93c1cbff000c9; the rows, red,
5de6442195ee6f7be725003311e17261c56a4f5e; the one line 43d4117243584e1d3d5dc936a578b4c12858de8c
(src/hands/system.ts, two lines added: a remark and
`else if (st.gripBlend >= 1 && existing.where !== "hand") letGo = true;`).

- (a) tests/hands.letgo-taken.test.ts on 5de64421: 3 failed, 1 passed of 4 ((T1), (T2), (T3) red: the slice still
  names the keys on N + 1; (T4) green). On 43d41172: 4 of 4.
- Printed, no bar, on the stand-in table after the line: the scripted hand that goes on naming holds the keys again
  from N + 2 (60 of 60 ticks); the mouse's hand and the hand that names nothing: 0 of 60.
- (b) The hands' whole group (npx vitest run --project unit --project nights tests/hands.): before, on 5de64421, 88
  files, 3 failed, 85 passed; 537 tests, 8 failed, 528 passed, 1 expected fail. After, on 43d41172: 88 files, 2
  failed, 86 passed; 537 tests, 5 failed, 531 passed, 1 expected fail. The one difference by file and by test's
  name: (T1) to (T3). Red before and after alike, by name on this base: sleeve-folds 1, camera-tips (C18) to (C21).
- (b) The nights. line_ticks (hand.whole, 9,300 ticks; the lines said and the pinned captions), seeds 1987, 2, 5, 9:
  the same sha256 before and after, 64050c8b…, c56bbec8…, f748019c…, 6375cf4a…. A stronger read by a probe (not
  committed): the hands' slice and every thing's row on every tick, then the whole world at the end, the same four
  nights: the same sha256 before and after, 21a481d7…, fd571111…, 627b6537…, ed72bf32…. In them 21,066 hand-ticks
  of a whole hold; the thing's where is "hand" on every one but 2 (the fan with no shape for one tick on seeds 2 and
  9, the let-go that stood before). The group's own printed world hash (hands.sentto, seed 1987): a01122e2…, the same.
- (c) On the merge's tree 0323c70ba65dba8ba6025a0747d41db52d3ac9ff (43d41172 with the first table's
  15e565a9140bccfab68502ddbda9cfa6609daf5b, no conflict, a tree only, no commit): tests/table.pothand.test.ts 3 of
  3; his five nights by his tool (blob fa778737) read the sha256 he mailed at 8:35 PM, each of the five:
  seed 1 c32f1753…, seed 2 df6a96a1…, seed 3 90ee34bc…, seed 5 4008aac5…, seed 1987 6c970046….
- His rows and nights hold the piece by the table's own call, not through the hands' system, so they cannot see
  the line. A probe (not committed) that does: night.first seed 2, the list read, a scripted hand takes the pot's
  piece nearest the seat through the hands' system and goes on naming it. Whole on tick 11,106; the table ends the
  hold on N = 15,662 (came_back on pot). WITHOUT the line the slice names the piece on 240 of the 240 ticks after
  N while the piece goes its way and rests on tick 15,693. WITH the line the slice reads null on N + 1, and on
  N + 2 the hand that still names the piece takes it again out of the air where it let it go: held on 239 of 240
  ticks, never landed. NOT MET by name: "a thing in the air" is ended for one tick only when a script goes on
  naming. No second line is built: the choice is the lead's.

# No hold back to a name whose hold the table ended (the lead's B5622 (1), the second choice). WORDS ONLY, written 21:18 MT, Dec 9, before the row and before the build.

Scratch only. Not named and not laid: it stays on this scratch until the pot's piece trial is ruled.

## What stands with the one line (MEASURED, above)

A hold that was whole, whose thing the table has taken from the hand, reads null on the next tick, N + 1. A source
that goes on naming the thing is given it again on N + 2 out of the air: on the merge's tree the piece is held on 239
of the 240 ticks after N and never lands; on the hands' own bench (the keys, tests/hands.letgo-taken.test.ts, (T1))
the hand holds the keys again on 60 of the 60 ticks after N + 1, first on N + 2.

## The rule (B5622 (1))

The hands' system gives no hold back to a name whose hold the table ended until the source has named null or another
thing once. In words of the code: when the one line of B5573 ends a hold, the hands' own memory keeps that thing's
name; while it is kept, an input that names that same thing is given no hold; the name is dropped on the first tick
the input names null or names another thing. A source that names nothing (a controller's fingers, a tracked hand's
joints) is not read by this rule at all: its hold is given and ended as before.

What it touches, said by name (B5378 (4)): a script that goes on naming, and any other source that names the thing on
the ticks after the table took it. A mouse's hand names its thing while the button is down; MEASURED on the bench
before this build it does not take the keys again (0 of 60), and the bar below holds it there. A controller's and a
tracked hand's inputs name nothing: untouched. What a tracked hand does stays UNKNOWN (B5363): no row is driven by
tracked joints.

What it keeps in the world's state: one name in the hands' own memory of that hand (beside the stroke's and the
slide's own), there only from the tick the table's taking ended the hold to the tick the source names null or another
thing. A night in which the table takes no thing from a whole hold carries nothing new.

## The bars, as words, before the row

- (T5), red first on the line as it stands: a scripted hand that goes on naming keys the table has moved from its
  whole hold. The hands' slice reads null on N + 1; on the 60 ticks after N + 1 the hand holds the keys on 0 of 60;
  at the end of them the keys are held by no hand and their where is "table" (the piece has landed).
- (T6) once the source has named null on one tick after the table took the thing, the same name is given its hold
  again as it was before this build (the rule ends; it is no ban). What this row reads before the build is printed in
  the results.
- (T7) the same with another thing named on one tick in the place of null.
- Bars that may not move (B5622 (1)): this file's rows (T1) to (T4), 4 of 4; the first table's
  tests/table.pothand.test.ts 3 of 3 on the merge's tree; the four nights' line_ticks (seeds 1987, 2, 5, 9) and the
  probe of the hands' slice and the things on every tick, the same by sha256 before and after; the first table's five
  nights reading his five sha256 on the merge's tree; the hands' whole group with no new red row (red before by
  name: hands.sleeve-folds 1, hands.camera-tips (C18) to (C21)); a mouse's hand and a hand that names nothing, 0 of
  60 ticks holding the keys again.
- On the merge's tree, by the probe (not committed): the scripted hand that goes on naming the pot's piece does not
  take it again, and the piece rests where the table's way ends.
- No bar above is moved, no test's limit is lengthened, no test is weakened. One build in src/hands only.

## The results of the one build (B5622 (1)), 21:32 MT

All MEASURED by hands_unit_twentyfive unless said. Red rows 74a936e114575f299f6954aa102428f60ea65d19, the build
eaeab0b1872d301c09ddfb897612a79691652091 (src/hands/state.ts one optional field, src/hands/system.ts three lines at
the let-go). No render, no paid call.

- Red first, on 74a936e1 (the line as it stood): tests/hands.letgo-taken.test.ts 1 failed, 6 passed. (T5) red: the
  scripted hand that goes on naming held the keys again on 60 of 60 ticks, first on N + 2, the keys' where "hand" at
  the end. (T6) and (T7) green before the build.
- On eaeab0b1: the file 7 of 7. (T1) to (T4) 4 of 4. (T5) 0 of 60 ticks holding again, the keys held by no hand,
  where "table". (T2) a mouse's hand, button down, and (T3) a hand that names nothing: 0 of 60, the keys where
  "table". tsc --noEmit exit 0.
- The four nights' line_ticks, sha256 before and after the same: 1987 64050c8b085e9941…a404a9; 2 c56bbec8…20ebdf;
  5 f748019c…d7e7e4; 9 6375cf4a…636215.
- The probe of the hands' slice and the things on every tick of the four nights (not committed): the four sha256
  the same before and after, no line differs.
- The hands' whole group on eaeab0b1: 88 files, 2 failed, 86 passed; 540 tests, 5 failed, 534 passed, 1 expected
  fail. Before the red rows and the build (the line as it stood, this file's four rows): 537 tests, 5 failed, 531
  passed, 1 expected fail. The red rows are the same five by name before and after: hands.sleeve-folds 1;
  hands.camera-tips (C18), (C19), (C20), (C21). No new red row.
- On the merge's tree 26270a00f84d54372151a1a0d45a9496c222733e (eaeab0b1 with the first table's
  15e565a9140bccfab68502ddbda9cfa6609daf5b, a tree only, pushed to no name):
  - tests/table.pothand.test.ts 3 of 3.
  - The first table's five nights read his five sha256: seed 1 c32f1753…1eff3b76; 2 df6a96a1…b886bb5c;
    3 90ee34bc…9b006ce9; 5 4008aac5…add1c8c1b9; 1987 6c970046…e7df88e1 (his sha256 are STATED by him; that mine
    read the same is MEASURED).
  - The probe (not committed), a script that goes on naming the pot's piece: the table ends the hold on N = 15,662;
    in the 240 ticks after N the hands' slice names the piece on 0 and a hand holds it on 0; the table tells "landed
    on felt" on tick 15,693; at N + 240 its where is "table" at (-273.2, 761.0, 344.3) mm. Before the build on the
    same merge: held again 239 of 240 ticks, never landed.
- UNKNOWN: a tracked hand (no row is driven by tracked joints, B5363); a controller's own source on a headset (the
  row (T3) gives the system fingers only, as that source does). Headset: UNKNOWN.
- Not named and not laid: it stays on this scratch until the pot's piece trial is ruled.

## Whose hold the rule reads (the lead's B5649 (2)), 21:45 MT

The rule stays for any source that names, as built; it is not narrowed to scripted hands. A mouse that keeps its
button down after the table ends a hold does not take the thing again (MEASURED, row (T2): 0 of 60 ticks); as for
a script, the name is given its hold again only after the source has named null or another thing once (rows (T6),
(T7), driven by a script; no row drives a mouse through that second half). A controller and a tracked hand name nothing today, so the rule does
not read them. What a tracked hand does stays UNKNOWN (B5363).
