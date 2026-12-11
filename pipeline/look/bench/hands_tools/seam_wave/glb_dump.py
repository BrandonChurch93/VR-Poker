# glb_dump.py DIR OUT: by file. Writes OUT/dump_film.json and OUT/dump_rough.json from DIR's four hand files in the form the ring tools
# read (position, uv, part of the cloth's mesh), so ring_thirds.py and ring_wave.py read a built file as they read the page's corners.
import json, os, sys
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/blender/hands')
from swap_sheets import read
from swap_cloth import meshes
D, O = sys.argv[1], sys.argv[2]
for tier, names in (('film', '%s_denim_cuff'), ('rough', '%s_hand')):
    out = {}
    for side in ('left', 'right'):
        j, b = read(os.path.join(D, '%s-hand.%s.glb' % (side, tier)))[:2]
        m = meshes(j, b)[(names % side) + '_mesh']['attrs']
        e = {'position': {'v': m['POSITION'].astype(float).ravel().tolist()}, 'uv': {'v': m['TEXCOORD_0'].astype(float).ravel().tolist()}}
        if '_PART' in m: e['part'] = {'v': m['_PART'][:, 0].astype(float).tolist()}
        out[names % side] = e
    json.dump(out, open(os.path.join(O, 'dump_%s.json' % tier), 'w'))
