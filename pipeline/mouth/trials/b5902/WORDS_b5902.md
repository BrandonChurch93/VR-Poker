# B5902: words before the tools (written 8:36 AM MT, Dec 10). One pair of draws and one sum; no build.

## (2) the control, ONE pair and no more
The frame: the close frame of B5872 (13.3 degrees, 1280 x 720, rough, the laugh's peak, eye (0, 1.20, 0.90), aim (0, 1.20, -0.859)), the tip's rough
file f7e0655d as it stands on bfa3d3fa. My scratch draw tool gets one flag, `--count`: with it the counting script of B5895 (5) is set before the
page loads and nothing is left out (the number that names a call to leave out is -1 throughout); the tool then prints how many calls the script
saw before the still and how many during it. Without the flag the tool sets no script. Draw 1: with `--count`. Draw 2: without. Then
`ctl_cmp.py` prints the two stills' sha256, whether they are one, the count of px that differ if not, and each against B5872's tip still of the
same frame (sha256 0b0cfdad...07ee). The patch is pushed beside these words before a draw.
Said now: the tool's still is taken through a small wrapper in both draws (it sets three names on the page's global object and nothing else);
so if draw 2 itself differs from B5872's still, the wrapper and not the script is what changed the picture, and I say that.
If the script alone changes the picture, the tool is set aside by name here and no read is made with it. No third draw.
What I expect: I do not know. In B5895 the one run with the script gave another picture and 0 calls counted; I have no cause for it.

## (3) the patch over Sal's left eye, by sum and no draw
`eye_box.py`. The 16 points of the 17 triangles of head.001 that meet the 5 texels (eye_files.out), from the tip's rough file, with the curves
of row F1.03 at tick 60 added (the rows' file alone; what the player adds in code is not in the sum), as a box in px of the close still, beside
the box of the wedge. The wedge's box is fixed now from B5872's split read: x 738..784, y 119..134 (184 px; the cut of my painting holds 185).
How the points are put through the camera, and its limit, said before the sum: I have not read the page's own placing of the head at that
tick (it hangs on the body's bones), so I cannot lay the file's frame in the room by code alone. The sum lays the file's frame on the still by
two marks the still itself shows: the middles of the two eyeballs of the file (their meshes' boxes) on the middles of the two pupils as read in
B5872's tip still (the darkest group of px in each eye's box: x 476..576 and x 710..810, y 112..172). That is a fit of four numbers (a shift, a
size and a turn in the picture's plane); the head's lean toward or away from the camera is not in it. As a check that does not hang on the
patch, the size it finds in px a mm is printed beside the camera's own (360 / tan(6.65 degrees) px at the distance from the eye to the aim).
Also printed: where each of the 5 texels' own middles falls in px (through the triangle that holds it on the picture), and the box of those
texels widened by one texel each way, since the page samples between texels.
The rule, fixed now: the boxes meet if the points' box and the wedge's box share at least one px. If they meet, the patch is read as the
carried file's older colour picture at those texels. If not, I say so and it stays UNKNOWN by name. No bar moves after the read.
What I expect: the boxes meet.
