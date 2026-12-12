# RESULT_b6956.md: B6956 (3), read C1, the GPU's own corners and face list

Written 5:26 AM MT, Dec 12. Root 1,976 MB free (1,977 MB before the start, 1,977 MB by the chain's line after it).

No cause is named. No src line, no head, page or check file changed. Nothing mended, placed, offered or laid. Nothing is called MET.

## The start (MEASURED; out/stage_d_draw.out, out/print.json sha 1cac4f5ea3735421, at 15bca66cd)

ONE page start by `chain_b6956.sh draw` as pushed at 8804092b4: exit 0, 257 s by the chain (forecast 261 s, bound 326 s). Frame 20, c1,
the head's own draw (draws of the head read: 1, more: 0). 7 stills, each the plain's bytes (sha begins 956c76b810ee62ef, b6921's).
The corner read filled no px and set nothing of the scene; 24 pieces of GL state read before and after: 24 the same; GL errors at
its six asks: 0. The once-more rule of B6948 (4) was not used.

## The rows (MEASURED; out/cread.out, sha 1877e1af8f5cc1f5, exit 0, at f03fb060e)

| row | forecast | came | |
|---|---|---|---|
| (K1) | exit 0, 261 s, bound 326 s, no cell begun past 300 s | exit 0, 257 s; the last still's line at 253 s | HELD |
| (K2) | 7 stills; the corner still the plain's bytes; draws read 1; hook back; errors 0 | 7; the plain's bytes; 1, more 0; back; 0 | HELD |
| (K3) | both texts compile, it links; uniforms not copied 0; the path's 73 of 73 | compile, compile, links; 19 names, 86 values copied, not copied 0; 73 of 73 | HELD |
| (K4) | face list 75,876 bytes; other than the page's index 0 of 37,938; sha begins 6d806c7fbf90c8f4 | 75,876 bytes; 0 of 37,938; 6d806c7fbf90c8f4, b6921's | HELD |
| (K5) | corners 7,439 of 7,439, each w over 0 | 7,439 taken, 7,439 finite, 7,439 with w over 0 | HELD |
| (K6) | GL state not back 0; GL errors 0 | 24 of 24 the same; errors 0 | HELD |
| (K7) | corners over 0.01 px or 0.01 mm from the lay's: 0 of 7,439 | 0 of 7,439; greatest 0.000035 px, 0.000101 mm; over 0.001 px: 0; over 0.001 mm: 0 | HELD |
| (K8) | from the GPU's corners, sample 4: 1.129250 m, face 1545, +20.30 mm; samples 1 to 3: +0.51, -2.17, +2.00 mm | 1.129250 m, face 1545, +20.2956 mm; +0.5096, -2.1678, +1.9968 mm | HELD |
| (K9) | stored depth 1.129952, 1.131229, 1.128937, 1.108955 m | the same four; every px of every sample as b6921's print | HELD |

No row fell. So the rule of B6956 (3) on a fallen part was not needed.

## What the read shows, and what it does not

- MEASURED: the face list the GPU holds for the head's draw is the page's index array, entry for entry (0 of 37,938 other), and
  the GLB's (0 other). This is read N1 of READS_b6956.md; it is now READ.
- MEASURED: gl_Position of each of the 7,439 points, taken with the head's own vertex text (20,788 characters, the length of
  the text the with still wrote out; the two texts were not set side by side, so that they are one text is STATED by the
  drawer's lines, not MEASURED), the head's own buffers at the head's own places (7 attributes, 0 at other places) and the head
  program's own values, is the lay's corner to within 0.000035 px and 0.000101 mm at the worst point.
- MEASURED: the faces laid from the GPU's corners with the GPU's face list give, at the four sample places of px (472, 535), the
  depths the lay gave: sample 4 is 1.129250 m on face 1545 (skin; points 1744, 1739, 6793), 20.30 mm behind the stored
  1.108955 m. Faces whose facing differs between the GPU's corners and the lay: 0 of 12,646.
- MEASURED, beside the rows: over the nine px of the depth read (36 samples), the faces laid from the GPU's corners stand
  within 1 mm of the stored depth at 17 of 36 and within 0.1 mm at 0 of 36. By sample the differences run alike in all nine px:
  sample 1 +0.50 to +0.72 mm, sample 2 -1.54 to -2.20 mm, sample 3 +1.87 to +2.15 mm, sample 4 -0.52 to -0.76 mm in eight px
  and +20.30 mm at (472, 535). I name no cause for this.
- So, as forecast, this read names NO cause. The 20.30 mm at sample 4 stands; cause UNKNOWN.
- STATED limits: the fill rule on a shared side is not modelled; this reader's sums are in 64-bit, the GPU's in 32-bit. The
  corners were taken by the read's own program (the head's vertex text with a fragment text that writes nothing), not by the
  head's own program; that its values are the head program's is MEASURED for the 73 names of the path and for the 86 values
  copied (not copied: 0), and no further.

## NOT READ, as it stands after this run

- gl_VertexID as the point's number (N2): NOT READ. It cannot ride in this hook (a draw by the face list is refused while a
  take is active in ES 3.0); said in READS_b6956.md.
- Frame 46 (N3): NOT READ. Frame 46's four px by sample: NOT DONE.
- C2 (the 72 stored depths against the lay moved by parts of a px) and C3 (the still's edge against the lay's edge), both by
  file with no start: not ruled, NOT RUN. They wait for the lead's word.

## My own faults in this step

- The reader's first run fell with exit 1 on a fault of its own, after (K1) to (K6) and (K9) and before (K7) and (K8): the lay's
  lines, run inside it, took the names `A` and `ix` it held for the corner arrays. The first print was pushed as it came
  (out/cread.first.out, exit 1, at 888cef07a); the reader was mended in those names only and pushed (c798ce1dc) before it ran
  again. No row, rule or forecast was changed. The rows it printed the first time are the same the second time.
- Hand runs before the push, heard by B6956 (4): `node --check cdraw_b6956.mjs` exit 0, `bash -n chain_b6956.sh` exit 0, and a
  python parse of the reader. They started nothing.

## Unpushed, under /dev/shm

7 stills and 3 arrays files in /dev/shm/mi/b6956/draw (16 MB), and b6936's 6 stills and 2 arrays files. Text prints are in out/.
