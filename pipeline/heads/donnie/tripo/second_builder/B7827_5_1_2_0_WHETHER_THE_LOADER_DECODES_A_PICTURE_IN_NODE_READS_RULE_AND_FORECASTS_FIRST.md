# B7827 5 (i), third of the three: whether three's loader decodes
# a picture in node. Reads, rule and forecasts first

Written 12:23 PM MT, Dec 14, by Donnie's head's second builder. By
reading files in the tree (read only) and, if it can be done, one
trial of a script of my own on plain node. No start, no test
run, no test or file of record changed, no copy opened.

WHAT IS NOT READ (B7792_1; B7816_3_4_1). Nineteen test files
parse the head's file through parseGlb and three's GLTFLoader. A
repaint changes the picture's bytes. Whether the loader decodes
the picture in node, so that a picture it cannot decode would
fail the parse, was NOT READ.

MISSES, first. I do not remember parseGlb's lines; I read its
call sites on Dec 14 (B7816_3_4_1) and not its body, or not so
that I can say it now. The forecasts are from what I know of
three, not of this tree.

READS, in this order, and no others: (1) rg for "parseGlb" under
/tmp/w/j3/tests and src: its definition, with 30 lines round it,
and whatever it imports for the loader (a stub of the picture, a
loading manager, a global set); (2) in the tree's node_modules,
three's GLTFLoader.js: the lines that load a picture
(loadImageSource, loadTexture, ImageBitmapLoader, TextureLoader)
and three's version; (3) whether the tree's test setup sets
createImageBitmap, Image, document or URL.createObjectURL (rg in
tests and the vitest config).

RULE. DECODES means: px of the picture are made from its bytes in
node on the parse's path. The answer is by file. A TRIAL, only
if a script of mine on plain node can call the same loader with
the same stubs without importing a test file: the page's film
head and my scratch film head parsed, each said to parse or
fail, and whether a picture object with px came back. If it
cannot be done so, NOT RUN and said.

FORECASTS.
F208. parseGlb (or its setup) gives the loader a stand-in for
the picture: no px are decoded in node.
F209. Three's loader asks for a picture through
ImageBitmapLoader or TextureLoader on a blob's URL; in node
neither decodes without a stand-in.
F210. So a picture whose bytes cannot be decoded would NOT fail
the parse in the nineteen; only a break of the file's own
layout (its json, its lengths) would.
F211. The trial, if run: both heads parse.

ADDED 12:24 PM MT, after the reads and BEFORE the trial (so not blind
to the files: the tests set createImageBitmap to a stand-in that
gives a 1 by 1 thing; three 0.185.0's loader then takes its
ImageBitmapLoader, which fetches the blob and hands it to that
stand-in; node is v20.20.2).
THE TRIAL, tool b7827.loader.trial.mjs, pushed before it is run:
plain node, no test file imported, the same two stand-ins (self,
createImageBitmap) as tests/scene.men.heads.test.ts lines 39 to
41, three's own GLTFLoader from the tree's node_modules. Parsed:
(1) the page's film head; (2) my scratch film head; (3) the
page's film head with every picture's bytes set to 0 IN MEMORY
(no file is written; no head file is made). Printed for each:
parses or fails; meshes; how many times the stand-in was called
and with how many bytes; the size of the picture objects that
came back.
F212. (3) parses as (1) does: same meshes, the stand-in called
as often, the pictures 1 by 1. So a picture that cannot be
decoded does not fail the parse.
