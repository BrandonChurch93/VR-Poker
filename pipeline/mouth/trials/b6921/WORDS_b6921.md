# WORDS_b6921.md: B6921 (1) and (2), written before any tool of this folder runs

## What is done

(1) ONE page start by `chain_b6921.sh draw` (the chain of b6907, names changed by `mk_hdraw_b6921.py`), drawer `hdraw_b6921.mjs`
(the drawer of b6907, its lines as they stood, and one still more). Nothing of the scene is changed. Frame 20, c1, px (472, 535).
At the head's own draw, in a hook after it, READ and nothing set:

- the head's world matrix, its model-view matrix, its shape weights by name;
- the camera's projection matrix and its world matrix, and the inverse of each;
- the bones' matrices if the head has a skeleton;
- the counts of the geometry drawn (points, index, draw range, group) and the faces the renderer counted for that draw;
- more than B6921 names, said here: the current program's uniforms as the GL holds them, the vertex shader's text (a file beside
  the stills), the material's displacement and polygon offset fields, some GL state by getParameter;
- after the still: the arrays of the geometry drawn (points, faces, each shape whose weight is not 0), in a file beside the stills.

(2) By sum, no draw, a tool pushed first: the printed values against the ones the lay used; the lay made again with the page's
values; the depth it gives at sample 4 against the stored 1.108955 m; the face that holds it.

## Forecast of (1), written before the start

- (W1) one start, exit 0, 256 s by the chain (band 245 to 290 s); bound 320 s (1.25 times).
- (W2) 5 stills, under 8 MB, under /dev/shm/mi/b6921/draw alone; root within 5 MB of its read before.
- (W3) the plain's sha256 begins 956c76b810ee62ef; the read, watch, with and after stills hold the plain's bytes.
- (W4) the hooks are back; no error printed; draws of the head read in the with still: 1.
- (W5) the head is a Mesh with no skeleton.
- (W6) the projection at the head's draw in the with still = the depth read's: greatest difference 0.
- (W7) the arrays come: points and faces kept; the geometry read is the geometry drawn.

## Forecast of (2), written before the start

- (S1) the page's head world matrix against the lay's: greatest difference of an element under 1e-6.
- (S2) the page's shape weights against the lay's: one name or more differs by more than 0.001.
- (S3) the page's camera matrices against the lay's: greatest difference of an element under 1e-6.
- (S4) the page's points and faces against the GLB's the lay used: the same counts; greatest difference of a coordinate 0.
- (S5) the lay made again with the page's values: at sample 4 within 1 mm of the stored 1.108955 m, and a face named.
- (S6) the lay made again: within 1 mm of the stored depth at 4 of 4 samples.

A row that reads otherwise than its forecast stops this line of work and is mailed (B6889 (3)).

## Limits

No src line, no head file, nothing mended, placed, offered, laid or deleted. Stills and arrays stay under /dev/shm, unpushed.
A file of the run goes into the repo only if it is text and under 10 MB. No cause is named past what the prints say.
