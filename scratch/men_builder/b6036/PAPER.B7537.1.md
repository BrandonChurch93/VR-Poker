# PAPER.B7537.1 — the men's builder, Dec 13, 2026, 12:41:49 AM MT (clock read as this is written), on the lead's B7537 (5)

Paper alone: zero starts, zero fetches, nothing typed in a words file or under src. Reads by file (rg, sed, and one
python read of the JSON head of two body files of the table's, named below), and sums on my own print
holdstep.b7527.txt. Nothing named, offered, laid or joined; nothing called MET. Headset: UNKNOWN by name; the emulator
is not a headset. Root 1722 MB, memory 6930 MB.

## Misses first

- C47, a limit I did not say in RUN.B7527.2 and in my mail of 12:29 AM: every distance there is from a pad point to
  the WORLD'S place of a stack (world.things, the stack's p), not to the place the game DRAWS the stack. By file the
  draw asks drawnOnMove first for a stack on a man's move (src/scenes/table/draw.ts l.1960 to l.1965) and draws it
  there, or not at all while it is hidden (l.1961). So "fly in to those piles", "at rest in the pot at the first step
  of each grab" and each "within N mm of a stack" stand for the world's things alone. Where each stack is DRAWN on
  those counts is NOT READ by that print. The numbers themselves stand. The next correction is C48.
- This touches two lines of B7537 as taken: (3) "at the first step of each grab the payments are at rest in the pot"
  and (4) "stacks of his own top up still fly in": both are of the world's place; as drawn, NOT READ.
- One read beyond rg and sed: python read the JSON head of public/models/table/table_props.rough.glb and
  table_props.film.glb (the table's body files; read, not touched, nothing written) for the stack's mesh. No repo
  process, no node.
- GUARD: nothing in B7537 differs from my paper.

## (i) A stack's width and height as the game draws it, and the pads' size

- The kind (what the rules and the solver hold): src/scenes/table/kinds.ts l.38, l.39: a box [0.134, 0.006, 0.063]:
  134 mm across (x), 6 mm tall (y), 63 mm deep (z); l.11, l.12 say the order. The comment at l.38: "134 by 63 mm".
- The men's own number for its height: src/scenes/men/reach.ts l.63, stackM 0.006; l.65, clearM 0.0005 (the pads'
  lowest point stands 0.5 mm over the top stack's upper face at the touch).
- What is drawn: src/scenes/table/draw.ts l.1276 to l.1289 (geometryOf): the loaded body's shape where the props file
  gives one, else a box of the kind's size (l.1286). The props file gives one for a stack: l.442 to l.444
  (PROP_GLB_NAME, stack: "table.thing.banded-stack"), taken as it is at l.1052 to l.1067 (no scale).
- That mesh, by its own min and max in the body file (STATED by the file's head; the node has no scale, turn or shift):
  - rough: x −67.5 to +67.1 mm, y −3.0 to +3.35 mm, z −31.75 to +31.75 mm: 134.6 by 6.35 by 63.5 mm.
  - film: x −67.5 to +67.5 mm, y −3.0 to +3.35 mm, z −31.5 to +31.75 mm: 135.0 by 6.35 by 63.3 mm.
  - So the drawn stack is the kind's box and 0.35 mm more over its top (the band), about the stack's p as its middle.
- Where and how turned it is drawn: draw.ts l.1964, l.1965: at drawnOnMove's place and turn where that answers, else
  at the world's p and q. src/scenes/table/onmove.ts l.127 (drawnOnMove), l.158 to l.184 (onMoveOf), l.157 and l.184
  (a stack of a top up, or one pulled from the hand, is hidden while it "stands").
- The pads have NO size of their own. They are points of the skin: the vertices that hang most on the last bone of
  each finger of the right hand (reach.ts l.354, l.383 to l.397; my words read them the same way, 229 points for
  Vince and 242 for Donnie). A pad point is the drawn skin's own surface there, so a pad point inside a stack's box is
  skin inside the stack.

## (ii) On which counts of my print a pad point lies inside a stack

What the print can tell, and for which place:
- It prints, for a stack, the least whole distance d and the least flat distance f of any pad point from the stack's p.
  It prints neither that pad point's own place nor the stack's turn, and p is the WORLD'S.
- So it can say "inside" only where the box's shape cannot matter: d under 3.0 mm (the box holds a ball of 3.0 mm
  about p whatever its turn). And, for a stack lying level, where d is 31.5 mm or less and the pad point's height
  from p (at most the root of d² − f²) is 3.0 mm or less. Past 74.1 mm (half the box's diagonal) it is outside.

Inside the box at the world's place, whatever the stack's turn (MEASURED as sums on the print):
- Vince: count 44, stack.Vince.27 at (−0.401, 0.755, 0.056), d 1.7 mm, step 5 drawn; count 49, the same stack at
  (−0.373, 0.755, 0.073), d 2.5 mm, step 6 drawn.
- Donnie: count 63, stack.Donnie.28 at (0.389, 0.761, 0.072), d 2.5 mm, step 5 drawn.

Inside if the flying stack is level (its turn is not in the print):
- Vince: count 50 (stack.Vince.27, d 5.1, f 4.3) and count 51 (stack.Vince.26, d 30.9, f 30.9).
- Donnie: counts 56 to 62 (stack.Donnie.28: d 23.7, 26.3, 28.7, 30.6, 4.9, 3.8, 3.0; stack.Donnie.30 on counts 58 and
  59: d 3.8, 6.5).

Inside a stack the world has at rest on a pile (lying level by the kind's rule, kinds.ts l.15; only the NEAREST such
stack is in the print on each count):
- Vince: counts 84 to 91, stack.Vince.30 (d 12.4, f 12.4); counts 128 to 131, stack.Vince.25 (d 8.4, f 8.2).
- Donnie: counts 64 to 67, stack.Donnie.28 (d 5.7, f 5.2); counts 80 to 83 and 84 to 87, stack.Donnie.32 (d 4.4, f 4.0;
  then d 3.3, f 3.0).
- These are stacks of the top up that came down on the pile where the pads stand.

The print cannot tell:
- Of the lines for stacks flying to a pile, 259 of Vince's 551 and 207 of Donnie's 464 have d between 3 and 74.1 mm
  with no sure answer; 288 and 247 are surely outside.
- Above all: whether any of this is DRAWN. A stack of a top up is made at the table's hold point and put on its way
  with a stamp (src/scenes/table/money.ts l.116 to l.130). The draw asks drawnOnMove for it. My print says the giver
  answers null for a top up's stack (both men, lines B7435 G), so by onmove.ts l.38 to l.46 it is drawn either alone
  from where it lay or where the world has it, and hidden while it stands. Which, and on which tick, is in no print
  of mine. The same holds for a payment's stack: it may be drawn standing or riding at the hold while the world has
  it in the pot.

## (iii) ONE next start, NAMED, not granted, not started

- Needed: yes, if "drawn through one another" is to be answered short of film. No start can answer film or a headset.
- The words: my blob f99c8ba0 with about 30 lines typed and one import more, drawnOnMove from
  src/scenes/table/onmove (the table's file, read by a throwaway copy under tests/, not touched; by its own comment
  it writes nothing, STATED). No line under src.
- What its print would put out, on every count, for each stack of his not drawn at rest:
  - whether the game draws it at all (hidden or not), its part (stands, rides, on its way, or "as the world has it");
  - the drawn place and turn beside the world's, and the distance between the two;
  - in the stack's own frame, with the rough mesh's size typed from (i): how many pad points are inside the drawn
    stack, the deepest and which finger; where none is, the least distance from a pad point to the stack's face;
  - one closing line for each man: the counts on which skin is inside a drawn stack, by kind of stack (a payment's, a
    top up's on its way, one at rest on a pile).
- On de06a74e alone. The check of the words alone: bound 5 s. The start: low 42 s, high 67 s, bound 83.75 s (MEASURED
  on this walk: 48.72, 51.69, 50.699, 51.819 s). Root lowest 1,700 MB or more, memory lowest 6,200 MB or more. The
  print 2.0 to 3.0 MB in /dev/shm. Reds: none forecast; the 1,424 old lines forecast the same.
- It would still not read: film; a headset; seeds 2 and 3; the first table's tree.

## NOT DONE by name

Any start; any fetch; any line typed in a words file or under src; the line at onmove.ts 161, 162; where a stack is
DRAWN on any count; a flying stack's turn; a pad point's own place; the vertices of the stack's mesh beyond the file's
own min and max; a join of the two brothers; a test of record; a word to another builder.
