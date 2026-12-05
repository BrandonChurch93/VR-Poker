# Donnie's head from Brandon's file

The file itself (`donnie_head_tripo_5b6fceb5.glb`, 148,755,372 bytes) is never in git. It comes from the release:

    gh release download tripo-heads-20261205 -R BrandonChurch93/VR-Poker -p 'donnie_head_tripo_5b6fceb5.glb' -p 'SHA256SUMS.txt' -D /tmp/tripo
    (cd /tmp/tripo && sha256sum -c /path/to/this/folder/SOURCE.sha256)

Two tools reduce it (system python needs numpy, scipy, Pillow, fast_simplification, xatlas):

    python3 tripo_cut.py --in /tmp/tripo/donnie_head_tripo_5b6fceb5.glb --points points.json --out /tmp/tripo/w
    blender --background --python tripo_tier.py -- --surface /tmp/tripo/w/film.npz  --source /tmp/tripo/w/source.glb --out donnie-head.film.glb  --size 2048
    blender --background --python tripo_tier.py -- --surface /tmp/tripo/w/rough.npz --source /tmp/tripo/w/source.glb --out donnie-head.rough.glb --size 1024

`tripo_cut.py` puts the bust in the game head's frame (mm by the irises' distance, origin between the irises), cuts the
clothes off by colour and height, and reduces what is left to the two tiers with a new unwrapping. `tripo_tier.py`
writes a tier's file and draws the file's colour and shaded normals onto it by rays (`../bake_normal.py`).
`points.json` holds the places given by hand. `cut.json` is what the cut measured.
