# READS_b6956.md: B6956 (2), the reads still able to name a cause for the 20.30 mm at sample 4

Written 5:15 AM MT, Dec 12, by file, with no start. Root 1,977 MB free. What was read before is taken from the result papers of
b6889, b6907, b6921, b6931 and b6936. STATED: the older folders were searched by word alone, not read through.

## What stands (MEASURED before, not read again here)

Frame 20, c1, px (472, 535), sample 4: stored 1.108955 m; the lay 1.129250 m, skin face 1545; 20.30 mm apart. The page's
matrices, weights, points and faces (b6921), the vertex text's path (b6931), getMorph's lines and the GPU's own point buffer
and shapes' texture (b6936) all stand as the lay has them.

One thing in b6889's print that no later read took up (RESULT_b6889.md, lines 58 to 67 of dread.out): at samples 2 and 3 the one
face whose plane holds the stored depth within 1 mm does NOT cover the sample's place; its outline lies 2.244 px and 1.765 px off.

Seconds of a page start: 257 s the last one (250, 250, 254 before it); each more still about 3 s. A page start writes under
/dev/shm; its text prints, pushed, take under 1 MB of root.

## 1. My own NOT READ list

| | read | what it would show if it is the cause | forecast | seconds | root before, after |
|---|---|---|---|---|---|
| N1 | the face list on the GPU, read back at the head's draw | entries other than the page's index array: the GPU draws faces the lay does not have | 0 of 37,938 other | one page start, 260 s | 1,977, 1,977 MB |
| N2 | `gl_VertexID` as the point's number | the point the vertex text works on for a corner is not the one the face list names | 0 of 37,938 corners other | no read of mine on hand does it: see the mend below | none |
| N3 | frame 46, the four px by sample | names no cause for frame 20's sample 4 by itself; it would show whether such a gap stands at other px too | 1 or more of 16 samples over 5 mm from the lay | one page start, 265 s | 1,977, 1,977 MB |

## 2. Which draw owns sample 4

Read before, left out: b6907 (out/vread.out). The head's own draw set the stored depth at 4 of 4 samples.

## 3. Which face owns sample 4

| | read | what it would show if it is the cause | forecast | seconds | root before, after |
|---|---|---|---|---|---|
| C1 | the GPU's own corners: `gl_Position` of every corner, taken with the head's own vertex text at the head's draw; then, by file, the faces laid from those corners at the sample places | corners other than the lay's, and a face of the GPU's own that holds 1.108955 m at sample 4: the cause is before the faces are filled (the text, the lists, the texture fetch) and the points are named | corners within 0.01 px of the lay's, 7,439 of 7,439; sample 4 again 1.129250 m, face 1545 | one page start, 261 s (carries N1 in the same hook) | 1,977, 1,977 MB |
| C2 | by file, NO start: the 72 stored depths on hand (the px, its 8 neighbours, 4 samples each, both row rules) set against the lay moved by parts of a px, 4 px each way | one move at which the lay holds the stored depths, sample 4 with them: the lay and the read do not name the same place, and the move says by how much | a move between 1.5 and 2.5 px gives 30 or more of 36 within 0.2 mm | under 60 s, no page | 1,977, 1,977 MB |
| C3 | by file, NO start: the head's edge in the plain still on hand against the lay's edge near the px | the lay's edge off the still's edge by the move of C2: the lay is off the picture, not only off the depth read | NOT forecast: the edge near the px has not been looked at | under 60 s, no page | 1,977, 1,977 MB |

## The rank

Of all: C2 first. It needs no start and it is where the one measured clue points. C1 second, N3 last.
Of the reads that are a page start: C1 first (N1 rides in its hook), then N3.

By B6956 (3) the read that goes as ONE page start is C1. My own forecast for C1 is that it names NO cause: it would clear the
vertex text and the face list at once. If it falls it names the points.

C2 and C3 are not page starts and B6956 does not rule them. I do not run them without the lead's word.

## Mended 5:16 AM MT, before any tool of (3) was written

- The paper's first line said 5:20 AM; the clock read 5:15 AM. Mended.
- N2 was written as riding in C1's hook. It cannot: C1 takes the corners by point number (a draw of points by the point list),
  and STATED, by the GL's own rule (OpenGL ES 3.0, the take of a vertex text's results), a draw by the face list is refused
  while the take is on. So C1 shows what the text gives for point number v; that the page's own draw hands the text the
  number the face list names stays STATED and NOT READ.

## Limits

No cause is named. Nothing mended, placed, offered or laid. No src line, no head, page or check file changed.
