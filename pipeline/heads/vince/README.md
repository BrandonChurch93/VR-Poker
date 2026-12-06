# pipeline/heads/vince: Vince's head, fitted from two views

Route (started Dec 4, 2026, MT). Every claim below is labelled MEASURED, STATED or UNKNOWN.

1. The starting head is ICT-FaceKit (`pipeline/blender/look/fetch_templates.sh`, read by `pipeline/blender/look/templates.py`, neither edited here). It gives the layout of points and the shapes, never the likeness.
2. Matched points, front: the MediaPipe Face Landmarker (478 points; a free model run on this machine, no paid call) is run on a copy of the top-left panel of F2 and on a plain front drawing of the template. The same numbered point in both gives a pair: where the template's surface is, and where Vince's is, across and up.
3. Matched points, side: the outline of the head in left profile on a copy of P2 (forehead, brow, bridge, tip and underside of the nose, lips, chin, underside of the jaw) is matched to the template's own outline from the side by its turning points, and a few places that are not on the outline (eye, ear, corner of the mouth, wing of the nose, angle of the jaw) are written down in `vince.json`. They give depth and height.
4. One smooth warp of the whole head (radial basis functions, one field per axis, both views weighted equally) moves every template point. Every shape is carried through the warp as `warp(point + move) - warp(point)`, so the layout and the 68 names carry over by construction.
5. Over that: the clay sculpt of what a warp cannot give (hooded lids and bags, nose-to-mouth lines, brows and hair as clay of their own, thumb marks), the mouth parts, the eyeballs, the toothpick, and the corrections of the lid shapes.

STATED: MediaPipe finds one face on each of F2's four panels (MEASURED Dec 4, 2026: 478 points on each).
