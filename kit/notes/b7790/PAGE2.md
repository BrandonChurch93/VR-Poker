# B7790 5 (vi), (vii), (viii). By file on 8f1ae744 and from my own papers; no start; no line typed

Reads named and forecasts pushed first at 45.263 (dcb3b4b6).

## (vi) onmove.ts l.161, l.162
 THE TWO LINES AS THEY STAND (8f1ae744, the same on 07307998):
  l.161 `const waits = t.heldBy === null ? waitingForHisAction(t) : null;`
  l.162 `if (waits) return hasGiver(...) ? { p: waits, q: ..., part: "stands", hidden: notOutYet(t) } : null;`
  (a thing whose man's action is not written yet, at a seat with a giver, stands where it lay; it is hidden if it is a top up's or comes from his hand, l.157.)
 GUARD, by my paper: NO LINE WAS EVER WRITTEN OUT BY ME FOR l.161 OR l.162. "onmove.ts 161, 162 NOT TYPED" in my status means those two lines stay as they are. The lines forecast BESIDE them, none typed, none chosen:
  O (45.170), onmove.ts l.164, in place of `if (!on) return null;`:
   `if (!on) return notOutYet(t) && t.where === "man" && t.data.path === true ? { p: [t.p[0], t.p[1], t.p[2]], q: t.q, part: "stands", hidden: true } : null;`
   FORECAST (45.170): a top up's stack is not drawn while it waits with the man; the drawer (draw.ts l.1,961) and 11 test lines in 6 files that say the drawer's rule go on agreeing; table.twonights' and table.touchtick's printed numbers move; which rows turn red UNKNOWN; from the tick its way starts the stack is drawn again in the air with no hand at it.
  D (45.169), draw.ts l.1,961, in place of `if (onMove?.hidden) continue;`:
   `if (onMove?.hidden || (!onMove && t.where === "man" && t.data?.path === true && (t.data.mvKind === "top_up" || t.data.mvFromHand === true))) continue;`
   FORECAST (45.170): no row red (weak); the six test lines and the drawer would part with no row to show it.
  H2 (the page at 45.9x, "hidden while held"), onmove.ts at l.158, before l.161, 1 or 2 lines: the reader says "stands", hidden, for a thing the world holds, whatever its stamp says. NEVER WRITTEN OUT as a line; no forecast of rows on my paper.
 WHICH NOT MET LINES THEY WOULD TAKE OFF, by number of kit/notes/NOTMET.table.md (124 lines, at 260cd4d3):
  O or D: l.121 (Added 45.169, the waiting stacks drawn in the air at the hold point) IN PART: the waiting alone; the same line says "Part of the hold, which stays FOUND, NOT MENDED", and the stack in the air on its way is left. So: NONE WHOLLY.
  H2: bears on l.113 (Added 45.117, the payment's stack shown on his pile from count 0 with no hand at it, on the trial trees). Whether it would take it off: NOT CAST; the line is of trial trees that are not laid.
  The wrist's 72.7 mm (l.111, l.115) and the hold's other lines: none of the three bears on them.
 The forecast of 45.263 "1 to 3 lines taken off": FELL: none wholly, one in part.

## (vii) WHICH TESTS OF RECORD NAME WHAT THE LID'S DIFF CHANGES, by file name (grep -l and counts alone; no test line printed, none changed)
 Which would TURN RED cannot be said without a start. By name:
  LIKELIEST, by what they read: tests/table.landing.test.ts (walks KINDS, 10 lines; footprintOf or shapeAt 24; the side table 3): if it checks every kind's outline against its size, the cigar box's turns. tests/table.peanutreach.test.ts (the cigar box 2 lines, the side table 7): the box beside the bowl; its outline and its top change. tests/table.restcast.test.ts (KINDS 11, footprintOf 3). tests/table.freeplace.test.ts (KINDS 3, footprintOf 26).
  NAME THE BOX OR THE SIDE TABLE, readers not counted: tests/table.audit.test.ts, tests/table.far.test.ts, tests/table.pbr-and-budget.test.ts, tests/scene.sal.takeoff.test.ts (the box); tests/table.edgefall.test.ts, tests/table.physics.test.ts, tests/table.bought.test.ts (the side table).
  COUNT THE LISTS footprintOf MAKES: tests/table.steady-alloc.test.ts (17 lines): the diff adds one number and no list there; forecast not red, weak.
  WALK EVERY KIND (15 files name KINDS): beside those above, tests/table.draw.test.ts, tests/table.built.test.ts, tests/men.emptyhold.test.ts, tests/men.test.ts, tests/talk-table.test.ts and five shop.* files: a new field on one kind; forecast not red, weak.
  Files naming: cigar_box 5; standingOf or standingFor 2; arcOver 2; pushApart 5; footprintOf 29; sendTo( 0.
 The forecast of 45.263 "3 to 8 files name the box with a reader the diff changes": by my count 1 names both (table.peanutreach); 4 more are likeliest by walking the kinds. FELL as worded.

## (viii) PIECES DRAWN THROUGH PIECES: WHICH FILE AND LINE BEARS. A list; nothing changed
 1. money.ts l.338 to l.348 (potTo): which pieces go, the highest first (l.347), each 3 counts after the one before (l.348). The WORLD's order.
 2. money.ts l.156, l.157 (pushToPot): the same for the way in: highest first, 3 counts apart.
 3. onmove.ts l.38 to l.46 (stepsOnMove): l.42 asks the seat's giver for the hand's steps; l.44, with none, takes aloneSteps.
 4. handsteps.ts l.456, l.457 (aloneSteps): a move with no steps whose action was written late goes alone from the tick the action was written (`cutAt: known`), the same count for every piece of that move, whatever its place in the world's order.
 5. handsteps.ts l.427, l.436: where mvKnown, that tick, is written.
 6. handsteps.ts l.296 to l.313 (placeOnMove): where the thing is DRAWN on a tick; it reads the move and the steps alone, no other piece.
 7. onmove.ts l.158 to l.185 (onMoveOf; l.170 calls placeOnMove): the answer the drawer takes; draw.ts l.1,961 draws it.
 8. cards.ts l.355, l.364 (stepPaths) and things.ts l.1180 to l.1192 (layAt): where the WORLD lays a piece when its way is done; the rule of levels is read there and nowhere on the way.
 NOT ON THE LIST, by line: freePotPlace (money.ts l.184 to l.283) and so FORM A, FORM B and LOWEST: they choose where a piece will lie, and read no drawn place.
 The men's giver (src/scenes/men, NOT OPENED) decides at 3 whether a move has steps at all.
 The forecast of 45.263 "4 to 7 places": 8 by my list. FELL by one.
A read by file calls no bar MET. Nothing named, offered or laid.
