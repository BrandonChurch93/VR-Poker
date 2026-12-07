# Donnie's collar ring fitted to his head's neck (the lead's B1440 (2), Dec 6, 2026)

Derived tools and numbers. Nothing here is approved art.

The stand collar's inside wall follows the head's own neck: `pipeline/blender/donnie/body.json`,
`jacket.collar.fitToNeck`; `pipeline/blender/donnie/build_body.py`, `collar_inner_r`.

## The table (`neck_table.json`, laid into body.json as `neckMm`)

Read off the head files of the heads' merge 17 (94c82264) joined to the body of c568e9de (local scratch 6c5c874e,
not pushed), with the head level and straight (the probe's pose "cards", look 0, 0, 0):

1. `bash probe.sh now` : the page draws rest, laugh, You, Sal and the level pose on both tiers and dumps every
   point of the head's and the body's draws as posed (`probe.mjs` is pipeline/heads/donnie/tripo/neck_probe.mjs of
   that merge with one switch more, `--nolaughs`). At most two renders at once; rough then film.
2. `python3 mktable.py 15.727` : the neck's skin cut at 7 heights from the collar's foot to its top; its radius
   about the ring's middle (z +15.727 mm in the body file: the bone `neck`) every 15 degrees from 30 to 180 from his
   front; the two sides' mean, the lesser of the two tiers, smoothed 1-2-1.

The paths inside the tools are the ones they ran with (`/tmp/gen/ring`, the tree at `/home/user/workspace/VR-Poker`).

## The counts

- `wedge.py DUMP STILLS_PREFIX RIB` : px of a page still whose first-met triangle is the collar's inside wall, and
  how many of those are under 32 and under 24 (the still's largest channel). RIB names the collar's triangles:
  `mesh:donnie_jacket_rib` on film, `rows:donnie_body:3312:4032` on rough (the pack's rows of the rib).
  Its `headThrough` numbers are not to be used.
- `geo.py DUMP RIB_NOW BODY_NOW.glb TRIAL.glb RIB_TRIAL [--map DIR] [--stills PREFIX]` : the same count with
  another body's collar put into the dump by the chest's move, no page; with `--stills` the px under 32 of the
  collar's inside, its top and end faces, and its outside.
- `board.py TIER TAG SUFFIX` : the five poses, before beside after, cropped.

## Another head

The table is that head's neck. A head with another neck needs steps 1 and 2 again and the body built again;
`tests/men.neckseen.test.ts` reads whatever head the tree holds against the bars.
