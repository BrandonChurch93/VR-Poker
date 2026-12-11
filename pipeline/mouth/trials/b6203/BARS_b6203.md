# B6203 (2), (3): the bars and the forecast, pushed before the lines, the fit and any read of them

Each is said MET or NOT MET with its number. None is moved or written again after the read.

| bar | what is read | asked | forecast (STATED, before any read) |
|---|---|---|---|
| (K0) | the three files read out of git: the fit's in, the control, the landed | sha256 d8ca9014, 120129b4, a461f884 | holds |
| (K0b) | the lip-rim count on the control | the same two edges over 3.0 mm as on the landed (rows 25699 to 25706 and 25687 to 25694), 3.195 and 3.178 mm within 0.001 | holds: the three later mends are of the lid, the brow and texels. If it does NOT hold I stop before the fit and mail |
| (K1) | the refit against the control, accessor by accessor, bit for bit | they differ in jawOpen's step at file rows 25694 and 25706 ALONE: 0 rows differ at rest, in any other attribute, in the index list, in any other shape; the same count of meshes, draws, materials, nodes, textures, images, accessors; the same bytes of every image; the file's length the same, 5,378,748 B | holds; the json may differ in jawOpen's min and max and in the recipe's echo, nowhere else |
| (K2) | the two rows' move | row 25694 by 0.428 mm and row 25706 by 0.445 mm, each within 0.001 | holds (by the sum of Report 361) |
| (K3) | the lip-rim count on the refit | 0 edges over 3.0 mm; the two edges at 2.750 mm within 0.001 | holds; the longest in the box 2.762 mm (skin), the gums' longest 2.756 mm (25711 to 25718) |
| (K4) | tests/scene.sal.lip-rim.test.ts, alone, on the tip and then with the refit laid | rule (a)'s row red on the tip and passed on the refit; no other row of that file red on the refit that is not red on the tip | holds |
| (K5) | my own rows' other files, each alone, on the tip and then with the refit laid: scene.sal.mouth-drawn, pipeline.mouth.bytes, head.sal-b4038-laugh-lower-row, faces.sal-smile-teeth-band, talk.mouth-drawn, mouth.bake, scene.sal.jaw-open-parity, scene.sal.lip-seam-parity | 0 rows red on the refit that are not red on the tip | NOT SURE. A row that holds the film file's sha256 or length against a record reads red on any other file; pipeline.mouth.bytes' Sal film row is red on the tip and stays red. If a row turns red I read that file once more with the CONTROL laid, to say whether the ease made it or the three mends the refit lacks, and I say it by name either way |
| (K6) | the draw (only if root reads 500 MB or over before each draw; else no draw and the sight stays UNKNOWN by name): Sal, film, the code's seat eye (0, 1.20, 0.90) on his mouth (0, 1.20, -0.859), 70 degrees, 1280 x 720, preset hand.before-draw; the control and the refit, each at the laugh's peak (the page's own laugh, tick 60) and at the recipe's face `aaWidest` (the widest speech shape that opens the jaw, jawOpen 0.749; baked by the tip's bake.py and served). ONE count: the px that differ, the refit against the control, each of the two faces | 0 px differ at each face | 0 px at each: the two rows lie on the lower gum's under face, behind and under the lower teeth, and move under 0.45 mm at jawOpen 1 |

Said beside the bars, no bar on them:
- The recipe's other speech face, `speechWidest`, names no jawOpen: the two files are the same file at that face by (K1), so it is not drawn.
- The draw compares the refit with the control, not with the landed file, so that the count is the ease's alone: the landed file carries three mends the refit lacks.
- What the refit is NOT: a file that could land as it is. It lacks the three later mends of Sal's head's builder. Nothing is laid or offered.
- A failed draw, bake or fit stops that stage; no second try. No test's time limit is lengthened, none skipped.
