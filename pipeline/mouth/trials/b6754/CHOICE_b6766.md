# B6754 (6), B6766: after read K. A least mend by file, or leave it as it stands. On paper only

Written at 9:48 PM MT, Dec 11 (the clock, read before this file was written). Nothing here is run on a page, drawn,
placed, offered or laid. No src line, no head file. It names no cause, moves no bar and calls nothing MET. Every
number below was printed first by paper6_b6766.py (pushed at 54551e65e before it ran), from pushed prints and papers,
from K's stills and from the tip's tree; the lines it printed stand here whole, each on a line of its own. MEASURED
means read on the page in the run named; "by sum" and "the lay" mean from the file, not on the page; STATED is my own
word; UNKNOWN is not read.

## (a) The four px beside what the seat's eye gets

Which cameras. From WORDS_b6374.md:
- c1 the seat's eye (0, 1.20, 0.90) at 70 degrees; c2 that eye 0.20 m right; c3 0.20 m left; c4 the draws' eye (0, 1.25, 0.898) at 70

K's two cameras, with the distance by sum:
- c2 (0.1471, 1.2, 0.7645), 0.200 m from the seat's eye; c3 (-0.1471, 1.2, 1.0355), 0.200 m from it

Neither of K's cameras is the seat's own eye. They are the seat's eye moved 0.20 m to the right and to the left.

How many px. A whole still holds this many px:
- 1,166,400

With the named triangles out of the head's own draw, K's still 4 is not the plain's at this many px of the whole
still, and they are the four cells' own px and no other (MEASURED, read K, frame 46):
- 1 px at c2 and 3 px at c3

At the seat's own eye. K did not draw c1. b6374 did, with its count of px of parts 1 to 5 apart from the opening
(the count (D6) reads), MEASURED in that one run at frame 46:
- c1 0, c2 9, c3 12, c4 3

So at the seat's own eye that count is 0: none of these showings was counted there. c4 is the draws' eye; its one
such px is cell 6, which K did not draw.

The four px, with the triangle and without it (MEASURED, read K; the last three numbers of each line are the plain's
bytes less the bytes without the triangle):
- cell 1, c2 (504, 545), triangle 9462: plain [103, 70, 57], without the triangle [123, 86, 71], less [-20, -16, -14]
- cell 2, c3 (497, 527), triangle 8765: plain [70, 41, 33], without the triangle [85, 51, 42], less [-15, -10, -9]
- cell 3, c3 (502, 562), triangle 8772: plain [113, 80, 67], without the triangle [133, 97, 83], less [-20, -17, -16]
- cell 4, c3 (528, 556), triangle 11358: plain [177, 135, 104], without the triangle [129, 88, 73], less [48, 47, 31]

Each px beside its eight neighbours (by file, from K's stills 1 and 4, the same bytes as the four on stills/mouth1 at
174c58fe9):
- cell 1: its eight neighbours' mean [124, 88, 72] in the plain and [124, 88, 72] without the triangle; the px less that mean [-21, -18, -15] in the plain and [-1, -2, -1] without
- cell 2: its eight neighbours' mean [91, 56, 46] in the plain and [91, 56, 46] without the triangle; the px less that mean [-21, -15, -13] in the plain and [-6, -5, -4] without
- cell 3: its eight neighbours' mean [133, 97, 82] in the plain and [133, 97, 82] without the triangle; the px less that mean [-20, -17, -15] in the plain and [0, 0, 1] without
- cell 4: its eight neighbours' mean [130, 89, 74] in the plain and [130, 89, 74] without the triangle; the px less that mean [47, 46, 30] in the plain and [-1, -1, -1] without

So, by those lines: without the triangle each px lies near its neighbours' mean; with it the px is darker than they
are at cells 1 to 3 and lighter at cell 4. One px each.

How large one px is, by sum (if the still fills its 70 degrees; the px at the still's middle):
- 0.0743 degrees (4.46 minutes of arc)
- 1.143 m (c2) and 1.144 m (c3) from the aim, so about 1.48 mm and 1.48 mm a px there

Read K's quarters (MEASURED):
- the quarter that leaves the px the plain's: ['lr'] at 4 of 4

The three other quarters each move the px to one and the same bytes. I read no more from that: it speaks neither for
nor against one sample a quarter, and where the page's samples lie in a px is read nowhere.

Cells 5 and 6 are not K's. What A's and B's pushed prints hold of them:
- cell 5: read A's nearest level with green 1.04 mm before the lay's skin; read B's whole colour 4 mm before it: True; cell 6: read A's nearest level with green 0.10 mm before the lay's skin; read B's whole colour 4 mm before it: True

What a reader at drawn size could tell: UNKNOWN. I hold no reader's word on any of the px, and a number is not an
eye (B1489). The two pairs for a reader are on stills/mouth1 at 174c58fe9, at drawn size, no scale, no filter:
b6754k_c2_plain.png beside b6754k_c2_less_triangle.png, b6754k_c3_plain.png beside b6754k_c3_less_triangles.png.

## (b) The least mend by file, beside leaving it as it stands

### The mend

It is the one mend whose effect K measured, and the only one I can put numbers to.

- Which file (at the tip 0743e0b4; the page is given this file by route in every read of mine):
  - pipeline/heads/vince/tripo/built/vince-head.rough.glb, blob b8de1b3f, 3,539,896 bytes
- Its last change on the tip is this commit ("pair n PLACED in public/assets/men and in built/"):
  - 5c7a3ad2 of Dec 9
- Whose file: not mine (B3746, B5771: I change no head file). It is made by the recipes under
  pipeline/heads/vince/tripo. Which builder holds it now is the lead's to say. STATED.
- What changes: triangles 9462, 8765, 8772 and 11358 are left out of the rough head's one index. No row is moved; no
  shape, no texture, no material changes.
  - 37,938 to 37,926 index numbers (12,646 to 12,642 triangles; 12 numbers, 24 bytes)
- Lines: a guess, STATED. One step of about twenty lines at the end of the rough head's own build (read the index,
  drop four triangles, write the file, print both sha256). None in src. I have not written it and I hold no such
  step. The four numbers are places in this very file's index; after any rebuild that orders triangles otherwise
  they must be found again by their rows (K's print holds the three rows of each).
- What K did not draw: all four out at once. At c2 only 9462 was out; at c3 only the other three.
  - index counts drawn in K: 37,935 at c2 and 37,929 at c3

What must be read again after it:
1. The plain gate. The head's sha256 changes, so b6374's plains gate nothing more. A guess, STATED: the new plains at
   c2 and c3 are K's still 4 bytes, if the three triangles of c3 show at no px of c2 and 9462 at none of c3. One
   page run tells it (K's own run was the time below).
   - c2 f9b7afe88e933da6 to fe0650ecd909d0e0; c3 f36f01080fceefe5 to c748dc37a05ca297
   - 289 s for 20 stills
2. (D6) and (D7) at c1 to c4, by b6374's own read on the new head.
3. The head's own rows and tests, the placed copy, and the rough's pairing with the film head. The film head is
   another file with other triangles. Nothing here is read on it.
4. Other moments and other eyes. Each of the four is a triangle of the lining or of the lower teeth; where it is
   what should be seen, leaving it out leaves a gap. K reads frame 46 at c2 and c3 only. Elsewhere: UNKNOWN.

What the mend would not do: close a bar. By b6374's counts less K's four px (a sum, not a read) (D6) would stand at
the counts below against 0, so NOT MET at c2, c3 and c4 still. (D7) is not touched by it.
- c2 8, c3 9, c4 3

### Leaving it as it stands

- Cost: no line, no file, nothing to read again.
- What stays: the four px, one each, at eyes 0.20 m to the side of the seat's; (D6) NOT MET at c2, c3, c4 by name,
  as now.
- What is not known: whether an eye tells any of the four; other moments ((c) below).

### My pick, and why. STATED

Leave it as it stands.
1. At the seat's own eye b6374 counted 0. The four px are at eyes 0.20 m to the right and left of it.
2. The mend closes no bar: (D6) would still be NOT MET at c2, c3 and c4.
3. The mend is in another builder's file, sets every gate on that head to be read again, and K measured its effect
   at one frame and two eyes only.
4. Leaving it is the cheaper to undo: it changes nothing, and the mend stays open as written here.

What would turn the pick: a reader's word that one of the px is told at drawn size, or a count at other moments
that finds many. The ruling is the lead's. I lay nothing and offer nothing.

## (c) Would the same test find more such px at other moments

UNKNOWN by count. I cannot say it by file.

- What the prints hold. Every still of b6374, b6697, read A, read B and read K is at one frame of one line (C6.21),
  one preset (night.first), one man (Vince), rough tier:
  - frame 46
  - 53 frames (0 to 52)
  - 50 frames with the action "laugh" (frames 2 to 51), jawOpen 0 to 0.35537, the greatest at 1 frame(s)
  No still of any other frame is held by these reads.
- Why a sum from the file cannot stand in for the page here. At the four px the lay puts the nearest corner of the
  named triangle this far behind the skin, where the page shows the triangle before the skin (A, B, K: MEASURED).
  So the lay does not find even the four known px, and a count by the lay at other frames would tell nothing. Why
  the two differ is not read.
  - 15.56 to 44.54 mm behind the skin
- The triangle test itself needs its triangles named first; what finds such px is b6374's count at other frames.
  That would be a page run. It is not asked here and waits for a word.
