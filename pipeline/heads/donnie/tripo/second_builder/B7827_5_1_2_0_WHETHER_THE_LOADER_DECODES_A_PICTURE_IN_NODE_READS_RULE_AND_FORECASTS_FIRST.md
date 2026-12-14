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
