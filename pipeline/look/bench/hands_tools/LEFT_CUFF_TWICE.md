# Why the left cuff's print read the rough tier's cloth twice (a read, 22:29 MT Dec 9, 2026; no build)

The left cuff's print (left_cuff_print_01, B5225 (4)) said: "The rough tier's file holds the band's faces twice
(picture area 0.284 against the film's 0.142): its px sums are doubled, its medians are not touched. Why it holds
them twice is not read here." It is read now. MEASURED by me on the print's own catch and on the built files; the
last line is STATED by the page's code.

- In the print's catch every cloth face of the rough hand has a second at the same three places, facing the same
  way, with points of its own: 3,300 faces in 1,650 twos on each arm, 0.00 mm apart; 1,854 cloth points, each
  sharing its place and its picture place with one other. The cuff's band: 560 faces in 280 twos; the sleeve's near
  part: 840 in 420. On film no face has a second (1,120 and 2,576 faces, each alone).
- The built files hold the cloth once in each of two meshes. public/models/hands/right-hand.rough.glb:
  right_hand_mesh 6,505 points, its cloth 927 points and 1,650 faces; right_hand_shadow_mesh 2,924 points, its cloth
  927 points and 1,650 faces. No face is held twice inside either mesh, on either arm. 6,505 + 2,924 = 9,429, the
  points of the one mesh the page draws (right_hand); the left the same (6,716 + 2,920 = 9,636).
- So the second copy is the coarser hand the file carries for the lamp's shadow pass. The page folds it into the
  drawn mesh after the main faces and draws the first range alone in the main pass (src/hands/clay-pose.ts,
  foldShadowHand: "the main pass draws the first range, the shadow pass the second"). STATED by that code; the draw
  range itself was not read on a page.
- The print read the mesh's whole list of faces, past the range the main pass draws. The doubled px sums on rough are
  the print's, not the page's: on the screen the cloth is drawn once. The medians stand as printed.
- Nothing is changed by this read: no file, no bar, no row.

Tools (not committed): /tmp/wp/leftcuff/twice.py, twice2.py, glbdup.py.

## The print's rough rows on the main range alone

MEASURED by me: the same catch, the first half of the mesh's faces (1,650 on each arm, none held twice), read by the
print's own reader.

| rough | faces that face the eye, as printed | on the main range | px of screen, as printed | on the main range | film, px |
|---|---|---|---|---|---|
| right cuff | 262 of 560 | 131 of 280 | 28,346 | 14,173 | 13,902 |
| right sleeve near | 372 of 840 | 186 of 420 | 143,053 | 71,526 | 71,776 |
| left cuff | 244 of 560 | 122 of 280 | 5,339 | 2,669 | 2,585 |
| left sleeve near | 378 of 840 | 189 of 420 | 123,028 | 61,514 | 52,953 |

Every other line of the rough rows (the rib distances, the texel's size, the angles, the band's width) is the same
to the last digit printed.
