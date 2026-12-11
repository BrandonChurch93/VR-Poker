# B6198: the two edges over 3.0 mm in the red row of tests/scene.sal.lip-rim.test.ts on Sal's film head; words before any tool (written 5:53 AM MT, Dec 11)

The lead's word (B6198 (2)): "Read by file, no build and nothing written to root: are those two edges in your piece on Sal's film head, and
does his count hold by your own print?" ((3): one mail by about 6:20 AM, misses first; no build before the lead's word.)

## Read before these words (reads of git alone; one named branch fetched into the scratch clone in shared memory, 0 MB on root)
- 0743e0b4e is the tip of agent/whole-game-upper. Its public/assets/men/sal-head.film.glb is git blob b0697561, the SAME blob as at the tip
  bfa3d3fa that I read yesterday (sha256 a461f884...; 26,221 points; the mouth's piece is rows 23855..26220, 2,366 points). Rows 25687,
  25694, 25699 and 25706 lie in that span. That they are the piece's rows is so far by the span alone; the tool reads their marks.
- The test (blob 05686a62, 440 lines; last changed at 9b9243fd). Its first rule, "B1705 (3)(a) ... lower lip jawOpen continuity", takes
  every row of the clay_head primitive with |x| under 36 mm, y between -98 and -81.5 mm and z over 25 mm, of ANY part mark, and every
  triangle edge between two such rows, and asks that the two rows' jawOpen steps differ by 3.0 mm or less. Its other two rules read the
  rows marked part 0 alone (their comment: B1932 (4)). I say what the file reads; I ask for no rule to be changed.

## The read: `rim_edges.py`, by file alone, on the blob written to /dev/shm/mi/b6198/sal.film.glb; no pose but the test's own sum
(the jawOpen step of each row as stored); no lay, no draw, no build; nothing written to root
1. The test's own count done again in my tool: edges in the zone, the longest, how many over 3.0 mm; then by the part marks of each edge's
   two rows. His numbers to hold or not: part 0: 271 edges, longest 2.762 mm, 0 over; part 4: 2 over, 25699-25706 at 3.195 mm and
   25687-25694 at 3.178 mm.
2. For every edge over 3.0 mm: its rows, whether each is a piece row (at or past 23855), its part mark, its rest place, its jawOpen step,
   and what the piece's own record in the file (extras.mouthInside) says made it.
3. For a mend in words: the part 4 rows in the zone, their jawOpen steps against their rest height, the part 4 edges within 0.5 mm of the
   bar, and the least change of a step that would bring both edges to 3.0 mm or under, with the rows it would touch.
4. The same count on the rough head of that tip (blob f7e0655d, in shared memory), for the row beside it.
What I expect, not sure of it: his count holds; both edges join two rows of the piece marked 4 (gums), one riding the jaw fully and one
eased toward the lip's skin; the excess is 0.195 and 0.178 mm.
One process; root and shared memory printed before the run. Nothing is named, offered, laid, mended or built.
