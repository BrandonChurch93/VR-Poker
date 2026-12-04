# Input pictures for image-to-3D (Stage A1)

One folder per man. Every picture is the man alone on a transparent background, square canvas,
made by `python3 pipeline/generated/make_inputs.py` from **copies** of the approved sheets in
`/tmp/approved_copy/` (`cp` from `references/approved/`; the folder itself is never opened for
writing and never handed to a tool). `record.json` beside the pictures holds, for each file: the
approved sheet it came from, the sha256 of the copy, the crop box, what was removed and how, the
enlargement, the size, and the sha256 of the result. `inputs_sheet.png` is the contact sheet (the
only picture here with drawn labels).

| file | what | from |
|---|---|---|
| `front.png` | whole man, front | turnaround (P1 Sal, P2 Vince, P3 Donnie), left third |
| `right.png` (Sal) / `left.png` (Vince, Donnie) | whole man, side; named by HIS side that faces the camera | turnaround, middle third |
| `back.png` | whole man, back | turnaround, right third |
| `head_front.png` | rest face, bust as the sheet cuts it | four-face sheet (F1, F2, F3), top-left |
| `head_right.png` / `head_left.png` | head and collar from the side view, cut on a level line, enlarged 2x (Lanczos) | turnaround, middle third |
| `*_noprop.png` | WORKING inputs we altered (cigar or toothpick taken out, mouth closed). Not approved pictures. | as above |

Which side: the nose in Sal's side view points to picture-right, so the camera sees his RIGHT side
(his ring hand, which is the picture-left hand in the front view, is the near hand: the two agree).
Vince's and Donnie's noses point to picture-left: the camera sees their LEFT side.
There is no picture of Sal's left side or of Vince's or Donnie's right side. A mirrored copy would
be wrong (ring, pocket square, toothpick, buttons sit on one side), so none is made.

Method of the cut-out: `cutout.py` (rembg `isnet-general-use` on CPU for a coarse mask, whole view
plus overlapping square tiles at native size; a guided filter on the picture's own luma to put the
soft edge on the outline; backdrop grey taken out of the half-covered edge pixels). No picture
model drew any pixel. Body views are not enlarged. Smoke (Sal): inside the boxes in
`inputs.config.json`, grey-white pixels are cleared, then any island not joined to the man is dropped.
