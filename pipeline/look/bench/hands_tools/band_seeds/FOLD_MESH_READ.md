# What carries fold-wide light and shade on the right sleeve, tier by tier: the mesh and the normal picture, by file read

Written 20:42 MT, Dec 10, by hands_unit_twentyfive. No draw, no build. From the page's kept corners at rest
(dump_rough.json, dump_film.json: position, normal, uv), the .glb's own corner counts, and the normal pictures built
outside Blender from the builder's source as it stands. No bar is called MET on it and no row is moved by it. Tools
`rings_tiers.py`, `normal_pic.py`; prints `t_rings_tiers.txt`, `t_normal_pic.txt`.

## The body's mesh (MEASURED; the right sleeve's body 20 to 200 mm up the arm from the hem)

| | rough | film |
|---|---|---|
| rings along | 11, 16.3 mm apart | 24, 7.6 mm apart |
| corners round | 29 (28 places, 9.8 mm apart) | 57 (56 places, 4.9 mm apart) |
| the sleeve's own shape round, the same on every ring (taken off) | 4.61 mm rms | 4.60 mm rms |
| the mesh's folds, in and out | 2.83 mm rms (-6.9 to +6.7) | 2.80 mm rms (-7.0 to +7.2) |
| their slopes along the arm; round it | 8.9; 8.2 degrees rms | 11.1; 8.7 degrees rms |
| their bands' way off the arm's axis on the cloth; one-wayed | 59.3 degrees; 0.19 | 74.6 degrees; 0.30 |
| the file's normals, tilt along the arm about each ring's mean | 8.4 degrees rms | 11.6 degrees rms |
| one whole wave of the built folds along the arm, in rings (diag1, diag2, cross) | 6.4, 4.7, 3.4 | 13.7, 10.1, 7.4 |

- The two tiers carry the same folds in mm (2.83 against 2.80 rms). Rough's slopes along the arm are 0.80 of
  film's and its normals' tilt along the arm 0.72 of film's: the wider rings flatten them.
- The folds' way on the cloth (59.3 and 74.6 degrees) is taken on the rings-by-corners grid by the sums of the
  slopes, as the fold tool reads a way; "one-wayed" here is of the mesh's shape, not of a picture's light, and is
  not set against the copies' pictures.

## The normal picture (MEASURED on the outside build; whether it is the page's own to the px was not checked)

Tilt off straight out, degrees rms, round and along:
- rough (the sleeve's square, 512 by 512 px): as it lies 16.71 and 16.65; smoothed at 0.005 of the way round 0.49
  and 0.58; at 0.02 of the way round 0.17 and 0.18.
- film (1024 by 1024 px): as it lies 19.50 and 20.42; smoothed at 0.005 of the way round 0.21 and 0.41; at 0.02 of
  the way round 0.11 and 0.06.
- With the sleeve 263 mm round, 0.02 of the way round is about 5 mm. So the normal picture carries the weave alone
  on both tiers: in forms 5 mm wide or wider it tilts 0.06 to 0.18 degrees, against the mesh's 8.4 and 11.6.

## What follows by sums (not MEASURED on a picture; no form is offered)

- Fold-wide light and shade under the colour field comes from the mesh (and the light) on both tiers; the normal
  picture adds none.
- The copies carry their folds' way from 0.19 to 0.51 W (FOLD_WIDTH_READ.md): about 13 to 35 mm across on our
  69 mm sleeve. A fold whose crests lie 52 degrees off the arm's axis, with four rings to a wave along the arm, is
  0.74 W across on rough's rings and 0.35 W on film's; with two rings to a wave (the bare least) 0.37 W and 0.17 W.
  By the corners round the same sums give 0.35 and 0.17 W (four to a wave) on rough and film.
- So at four rings to a wave rough's rings as they stand carry no fold inside the copies' 0.19 to 0.51 W (0.74 W
  is the least), and at two rings to a wave none under 0.37 W; film's carry down to 0.35 W at four. Folds narrower
  than that would have to be in the normal picture or on more rings.
  (B5900 (2): 30,000 stays; no ring is added here.)

## UNKNOWN

- What the light does on each tier (the light is not mine): the two tiers' rest under the colour field differ more
  than the mesh's slopes do (rough's right rest lies at 3.5 to 12.7 degrees, film's at 31.4 to 48.5).
- The left sleeve; any pose but rest for the mesh's numbers; a tracked hand.
