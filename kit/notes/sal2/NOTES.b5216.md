# B5216 (2): film's piece of 359 px under the collar at tick 124, one print by parts (no build)

Tree drawn: c9dc57f9 (agent/sal2-cap-close-bars over cf9ae73a, 36 mm). Close eye, tick 124, the window x 380..539,
y 440..589 of the 768 still. The count: the head's px of the window whose paint with no light has red under 140.
MEASURED: `bash /tmp/k/print/one41.sh f41_t124 film 124` (11:03 to 11:05:49 AM), `bash /tmp/k/print/one41.sh r41_t124
rough 124` (to 11:03:07 AM), then `python3 /tmp/k/print/piece41.py <dir> <tier>`. Tools: scratch/b5216.print41.mjs.txt,
b5216.one41.sh.txt, b5216.piece41.py.txt. Prints: scratch/b5216.piece.{film,rough}.t124.txt. Pictures:
scratch/b5216.piece.{film,rough}.t124.window.png (still | no light, the piece's edge in green, 6 times) and
...views.png (top: the head alone with no light from three sides, the piece's file box in green; bottom: Sal's meshes
from the same eye).

| | film | rough |
|---|---|---|
| head px in the window | 5085 | 4650 |
| of them paint red < 140 | 359, ONE piece | 229 in three pieces: 162, 62, 5 |
| box in the still | x 450..464, y 481..521 | 162: x 450..459, y 482..508; 62: x 449..456, y 457..473; 5: x 446..448, y 463..465 |
| lit, mean | 113,53,41 | 122,67,51 (162); 111,60,46 (62) |
| no light: least / middle / most | 84,48,52 / 107,66,69 / 115,75,76 | 84,44,45 / 96,58,58 / 139,107,107 (162) |
| place on the head's own file, mm | x 73.7..83.9, y -206.7..-168.2, z -138.5..-82.6 | 162: x 71.1..73.3, y -194.9..-172.1, z -127.4..-111.0; 62: x 68.3..71.2, y -169.5..-156.3, z -127.3..-112.7 |
| px with file y under -145 mm | 359 of 359 (45 under -200) | 229 of 229 |
| back faces | 0 | 0 |
| in the room, m | x 0.110..0.131, y 0.984..1.037, z -0.806..-0.716 | 162: x 0.111..0.124, y 1.001..1.034, z -0.789..-0.761 |
| what touches it | shirt at the left (41), coat (27) and waistcoat (12) at the right | body mesh (shirt) at the left (27), coat at the right (23) |

- The head file's box: x -107..105, y -248..108, z -184..73 mm (film 26,221 points, rough 6,525; not skinned).
- The head px of the window by file y: film below -200: 45 (all 45 dark); -200..-145: 2214 (314 dark); -145..-100:
  2826 (0 dark). Rough -200..-145: 1953 (229 dark); -145..-100: 2697 (0 dark). No dark px above -145 mm in the window.
- With the head drawn alone and no light (views): the file's paint below about y -145 mm is dark (red < 140) on the
  side and the back down to the file's lowest edge -248 mm; from the side eye 83,966 of 101,827 dark px (film) lie
  below -145.
- WHAT IT IS, by place and paint (MEASURED): front faces of the mesh "head" on sal_head_mount, on the file's lower
  neck, his left side behind the ear (file x +68..+84, z -139..-83), 23 to 62 mm below y -145, seen through the gap
  between the shirt's collar (left) and the coat and waistcoat (right). It is the same part of the file as rough's
  163 px (162 here: the print's window rule and the row's piece rule differ by 1 px), 14 px wide and 41 rows on film
  against 10 px and 27 rows on rough.
- By name (STATED, Sal's head's builder, 11:02 AM): the file's "lower neck skirt", y under -145 down to -248 mm, the
  dark baked into each file's own baseColorTexture (film 363 of 953 points under -145 with luma < 110, rough 17 of 84).
- UNKNOWN: why the gap between shirt and coat is open there on film at tick 124 (no read spent); whether the skirt
  is meant to be seen.
- No bar is laid on film's 359; it stays on the NOT MET list by its numbers.
