# Donnie's head from Brandon's file

The file itself (`donnie_head_tripo_5b6fceb5.glb`, 148,755,372 bytes) is never in git. It comes from the release:

    gh release download tripo-heads-20261205 -R BrandonChurch93/VR-Poker -p 'donnie_head_tripo_5b6fceb5.glb' -p 'SHA256SUMS.txt' -D /tmp/tripo
    (cd /tmp/tripo && sha256sum -c /path/to/this/folder/SOURCE.sha256)

Two tools reduce it (system python needs numpy, scipy, Pillow, fast_simplification, xatlas):

    python3 tripo_cut.py --in /tmp/tripo/donnie_head_tripo_5b6fceb5.glb --points points.json --kinds donnie.kinds.tri.npz --out /tmp/tripo/w
    blender --background --python tripo_tier.py -- --surface /tmp/tripo/w/film.npz  --source /tmp/tripo/w/source.glb --out donnie-head.film.glb  --size 2048
    blender --background --python tripo_tier.py -- --surface /tmp/tripo/w/rough.npz --source /tmp/tripo/w/source.glb --out donnie-head.rough.glb --size 1024

`tripo_cut.py` puts the bust in the game head's frame (mm by the irises' distance, origin between the irises), cuts the
clothes off (with `--kinds`: the triangles the hair's builder's `donnie.kinds.tri.npz` reads as cloth, chain or not told,
copied here from agent/head-donnie-hair at f810ca74; without it: by colour and height), and reduces what is left to the two tiers with a new unwrapping. `tripo_tier.py`
writes a tier's file and draws the file's colour and shaded normals onto it by rays (`../bake_normal.py`).
`points.json` holds the places given by hand. `cut.json` is what the cut measured.

`donnie-head.film.glb` and `donnie-head.rough.glb` here are what the two tools gave: the head as the file has it, at
rest, no shapes, no eyes or mouth of their own. They are not yet in `public/assets/men/` (the page's test of the head
asks for the named shapes). `donnie-head.*.json` is what the drawing of colour and normals measured.

## The game head's points on his surface (lead's B986)

From B986 the two tier files here are no longer his surface reduced (tripo_tier.py) but the game head's own skin points, in
their order, laid on his surface at rest, so that the 67 named shapes, the sockets, the eyeballs that turn and the mouth's
inside with teeth and tongue go with them:

    python3 source_arrays.py                         # his surface as arrays (points mm, triangles, kinds) from tripo_cut.py's source.glb
    python3 lm106.py                                 # 106 marks in a front picture of each head (2d106det.onnx, a free download; not in git)
    python3 fit.py --tier film|rough --old <the built head of 6becf6c9> --src <arrays> --marks-old lm106_old.npy --marks-new lm106_new.npy --out donnie-head.<tier>.glb --report x.json
    blender --background --python bake_tier.py -- --source source.glb --tier donnie-head.<tier>.glb --size 2048 --skin source.skin.npy --hair source.hair.npy
    python3 pictures.py --glb ... --out ... --set material:colour|normal:size:png|jpegNN ...

fit.py: marks warp the old skin towards his face; then in rounds each outside point goes to his nearest skin (under his hair
it sinks up to 5 mm below the hair); the lids' rim is laid on the edge of his painted eye and the eyeballs are set behind it;
the neck under his cut runs on to the old ring; each shape's offsets go through the turn and stretch their neighbourhood took;
gums, teeth and the mouth's inside go by one move fitted on the lips; his hair is a still piece reduced from his own hair
triangles; unwrap.py lays the skin out round the head with one seam at the back and leaves folds to xatlas. The numbers of a
build are in donnie-head.<tier>.json. His painted eyes are not drawn from: no texel takes their colour.
