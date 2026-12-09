# VT82: VT80's one change read again over the mended base VT81 (B4829 (4), B4845 (4)). Carried, not placed, not named.

Recipe: `pipeline/mouth/trials/vince.VT82.json` = VT81's with one number changed: `hollowSides.film.cap` red 0.3 -> 0.15 (VT80's one change).
Fitted over the unfitted pair of be506651259350e4ca0e30e92c4a67f47a39b41a by `vt82.sh` (fit, the laugh's draw at 13.3, 26.3 degrees and from the seat, the
spoken frame C6.10 f14 at 13.3 and 26.3 degrees). All below MEASURED unless marked.

| bar | read | |
|---|---|---|
| (h1) rough byte for byte; film differs in the hollow's COLOR_0 alone | rough sha256 410213fea1b04f6b... (blob 4f9b07b9, 3,143,128 B) = VT81's and the base's; film sha256 ce3c006e29a8e114... (blob 8b41c265, 8,460,216 B), 1 accessor of 85 differs (mesh 3 prim 0 COLOR_0) (`glbsame.vt81_vt82.film.txt`) | MET |
| (h2) the reports' keys the same but the cap; triangles the same | the two film reports differ in `cap` 0.3 -> 0.15 and `pointsBroughtDown` 108 -> 148 alone | MET |
| (h3) laugh 13.3: the two corner boxes' median red | 54 and 54 (VT81: 90 and 90); red 85 to 95 in the hollow 48 (VT81 1,885); red over 70 in the two boxes 35 (VT81 1,587) | MET |
| (h4) neighbour steps over 20 in the boxes, each no more than 39 | left 41, right 22 (VT81: 78 and 66; VT80 over VT78 read 41 and 22) | left NOT MET (41 against 39), right MET |
| (h5) outside the hollow's px and 1 px of rim, px differing by over 8 from the base's still | laugh 13.3: 0; laugh 26.3: 0; from the seat: 0; spoken 13.3: 0 (249 differ at all, none over 8); spoken 26.3: 0 (89 at all) | MET |
| (h6) the parts stills against the base's | 0 px differ in all five views | MET |
| (h7) the spoken frame's inside counts not worsened; the hollow's paint outside the opening | spoken 13.3 red over 70: 187 (VT81 187), 26.3: 58 (58); paint outside the opening 0 px and 0 px (and 0 and 0 in the laugh) (`cheekpx.txt`) | MET |
| (h8) at 6x | SEEN: in VT81 each corner holds a flat red wedge with a hard edge against the dark; in VT82 the wedge is brown and the edge is still there, fainter. Picture on stills/mouth1. | SEEN, no bar |

Files: `hbars.laugh.txt`, `hbars.spoken.txt`, `cheekpx.txt`, `vince.film.json`, `vince.rough.json`, `vt82.sh`.
The sheet by lot is on sheets/mouth1 (vince_laugh_sheet_7.png), composed by `../vsheet.py`; its key is not in the tree.

VT81's bar 4 (the rest, film, 13.3 and 26.3 degrees, base VT78 against VT81): 0 px differ at all in both lit stills and both parts stills
(`../vt81/rest4.txt`, drawn by `../vt81/rest.sh`, read by `../vt81/rest4.py`). MET.
