# B7827 5 (i), third of the three: the loader decodes NO picture
# in node. The tests give it a stand-in; a picture of zeros parses
# the same

Written 12:25 PM MT, Dec 14, by Donnie's head's second builder. By
reading the tree (read only) and one trial on plain node. No
start, no test run, no test or file of record changed, no head
file made, no copy opened. Reads, rule and forecasts c10869529
(before any read); the trial's tool and F212 c6733bd17 (after the
reads, before the trial); sum b7827_loader_trial.reads.json
(sha256 b3133ea7).

MISSES, first.
1. F212 and the trial's rule were written after the reads: not
blind to the files.
2. My rg for the stand-in was cut at 20 lines. I SAW it set in
src/scenes/sal/built/testing.ts (ensureNodeGlbEnv, lines 36 to
39) and in tests/scene.men.heads (39 to 41), scene.donnie.mouth-
inside (70 to 72), mouth-reach (55), mouth-tongue-width (41). The
other mouth files and the rest of the nineteen are NOT READ line
by line for it.
3. The trial is my script with the tests' stand-ins copied, not
a test: no test was run.

FOUND, by file.
(a) Each parseGlb read sets self and, where node has none, a
createImageBitmap that returns a thing 1 by 1 with no px, then
hands the whole file to three's GLTFLoader.parse (three
0.185.0).
(b) GLTFLoader.js 2600 to 2606: with createImageBitmap defined
it takes ImageBitmapLoader. Lines 3287 to 3372: the picture's
bytes are wrapped in a Blob, given a blob URL and loaded;
ImageBitmapLoader.js 173 to 179 fetches the blob and hands it to
createImageBitmap: the stand-in. The bytes are carried; no px
are made from them. With no stand-in the loader would take
TextureLoader, which wants a document: node has none.

FOUND, by trial (node v20.20.2, plain; no createImageBitmap of
node's own):
  the page's film head (db9ba1f1): parses; 6 meshes; the stand-in
    called 4 times with 67,309, 474,638, 469,482, 1,289,411
    bytes; 4 pictures on materials, each 1 by 1, no px.
  my scratch film head (7e75aed7): parses; 6 meshes; 4 calls; the
    paint's bytes 500,066 where the page's are 469,482; else the
    same.
  the page's film head with all 4 pictures' bytes (2,300,840)
    set to 0 in memory: parses; 6 meshes; 4 calls, the same
    sizes; 4 pictures 1 by 1. No error printed.
The tree and the page's head are as they were (status 0;
db9ba1f1).

SO. In node the loader decodes no picture. A repaint of the
picture's texels cannot fail these parses, and neither could a
picture whose bytes decode to nothing: B7816_3_4_1's "a repaint
that broke the picture's own bytes could fail the parse in 19
files" is WRONG for the picture's content; only a break of the
file's own layout (its json, its lengths, a view past the end)
could. The reverse holds too: no parse in node SEES a bad
picture. Whether a picture decodes is seen only where a browser
draws it (tests/men.headdrawn.test.ts and a start).

FORECASTS. F208, F209, F210, F211, F212 stood.

MENDED: nothing here; B7816_3_4_1's sentence is bracketed in a
next paper (OWED).

No bar MET. Nothing named, offered or laid.
