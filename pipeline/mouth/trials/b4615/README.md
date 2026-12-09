# B4615 (1): the readers' boxes on Vince's VT69 with the piece's mark off (a print only)

Taken to mean: the mark `extras.mouthInside` (written by fit_mouth.py on the head's mesh) taken off a /tmp copy of VT69 (`nomark.py`; the binary chunk the
same bytes). It is the one thing `src/world/lights.ts` reads of the piece (`headHasOwnMouthShade`): with it the game's own darkening of Vince's mouth box
stays off; without it the darkening is on. Nothing else of the file changes; the copy is for the draw only.

- `boxes.sh <laugh label> <spoken label>`: m353's boxes (rows 7, 5, 3, 1) by part with `b4603/boxparts.py`. Run on VT69's own stills it gives
  `b4603/boxparts.m353.vt69.txt` again line for line (0 lines differ).
- `vbakenm.sh`: the spoken frame's draw; bake.py needs the mark, so the mix is baked first and the mark is taken off the baked copy.
- `boxparts.m353.vt69.nomark.txt`: the boxes without the mark. `boxparts.m353.vt69.both.txt`: with and without, box by box.
- `markdiff.py`, `markdiff.vt69.txt`: the four close cells, lit px that differ by part.
