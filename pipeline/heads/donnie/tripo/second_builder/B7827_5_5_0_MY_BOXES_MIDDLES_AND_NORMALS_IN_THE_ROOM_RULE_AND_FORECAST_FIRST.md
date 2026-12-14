# B7827 5 (v), first entry (owed by 5 (iv)): my boxes' middles and
# normals in the room: rule and forecast FIRST

Written 12:50 PM MT, Dec 14, by Donnie's head's second builder, BEFORE the
sum. By sum on my own files (the fit of B7328: fit.npz, fit.json).
No start, no line typed, nothing painted, no mail to another builder.

## MISSES, first

- I have read the cheek box's middle in the room already (5 (iv):
  0.7806, 1.2375, 0.0541). This forecast is not blind to it.
- The fit keeps two parts of the mesh's normal (nx, nz), a mean over
  each px. The third is made by sum, its sign from a plane's.

## Rule

- Each box's seen px on still A (film, rest): the middle on the
  skin; a plane through the px by least squares, its normal turned
  toward the seat; the mesh's own mean normal; both in the room.
- A box's normal is HELD only if the two ways lie within 10 degrees.
  If not, both are printed and neither is held.
- This is a place and a facing to hand on. It is no sum of light.

## Forecast

F233. Cheek box: the two ways within 10 degrees; the normal within
30 degrees of the line to the seat; in the room it points mostly
toward -x and +z (x between -0.85 and -0.45, z between 0.45 and
0.85, y between -0.3 and 0.3).
F234. Under-jaw box: the normal points DOWN in the room (y under
-0.3) by both ways; jaw box between the two.

No bar MET. Nothing named, offered or laid.

## Added 12:51 PM MT, AFTER the first sum's output and BEFORE a second

The first sum (b7827.boxnormal.py at 0de012c1b) is read. Its two
ways lie 11.84 degrees apart on the cheek box: by the rule NOT HELD.
Its second way is weak: it makes the normal's y from the means of x
and z, and a mean of unit normals is short wherever they spread, so
it OVERSTATES y. A third way, the mesh itself, by
b7827.boxnormal2.py (pushed with this part, before it runs): the
home tree's film head read only; triangles whose middle lies in the
box and within 0.004 m of a seen px of it; their own vertex normals
and their face normals, weighted by area.

- The rule now: a box's normal is HELD if the mesh's vertex normal
  and the plane's lie within 10 degrees; the vertex normal is the
  one handed on (it is what the head's shader lights by, as far as a
  file can say; the shader's lines are NOT READ).
- A check printed first: the seen px lie on the mesh's vertices
  within a few mm (the fit's frame is the mesh's).

F235, not blind to the first sum. Cheek: vertex normal within 10
degrees of the plane's, its y in the head's frame between -0.2 and
0.05: HELD. Jaw: HELD. Under and outer: NOT held (the boxes wrap an
edge).
