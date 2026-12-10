# A SUM, not a build: the cloth's points of the dent build laid back toward the standing files' by a share s
# (point = standing + s x (dent build - standing); the dent's term is one number times a field, so this is what the
# same pass at SLEEVE_DENT_M = 4.8 mm x s gives for the points). Files go to /tmp alone and are read by the two
# committed tools' own sums (rib_turn.turns, mesh_dents.py). Nothing is written to the tree.
import json, os, struct, subprocess, sys
import numpy as np
ROOT = '/home/user/workspace/VR-Poker'
sys.path.insert(0, ROOT + '/pipeline/look/bench/hands_tools')
import rib_turn

def parts(path):
    b = open(path, 'rb').read()
    jl = struct.unpack_from('<I', b, 12)[0]
    j = json.loads(b[20:20 + jl].decode('utf8'))
    return b, j, 20 + jl + 8

def pos_ranges(j, bin_at, names):
    out = []
    for m in j['meshes']:
        if m['name'] in names:
            for p in m['primitives']:
                a = j['accessors'][p['attributes']['POSITION']]
                v = j['bufferViews'][a['bufferView']]
                out.append((m['name'], bin_at + v.get('byteOffset', 0) + a.get('byteOffset', 0), a['count']))
    return out

FILES = ['left-hand.rough.glb', 'right-hand.rough.glb', 'left-hand.film.glb', 'right-hand.film.glb']
print('share | depth mm | ribs over 34 (most): rough L, rough R, film L, film R | dents 30 mm or longer at 0.8 mm under: rough L, rough R, film L, film R')
for s in [float(x) for x in sys.argv[1:]]:
    d = '/tmp/wp/dent/s_%03d' % round(s * 100)
    os.makedirs(d, exist_ok=True)
    ribs = []
    for f in FILES:
        side, tier = f.split('-')[0], f.split('.')[1]
        names = [side + '_denim_cuff_mesh'] if tier == 'film' else [side + '_hand_mesh', side + '_hand_shadow_mesh']
        bo, jo, ao = parts('/tmp/wp/dent/old/' + f)
        bn, jn, an = parts('/tmp/wp/dent/built/' + f)
        out = bytearray(bn)
        ro, rn = pos_ranges(jo, ao, names), pos_ranges(jn, an, names)
        assert [(a, c) for a, _, c in ro] == [(a, c) for a, _, c in rn]
        for (name, oo, c), (_, on, _) in zip(ro, rn):
            po = np.frombuffer(bo, dtype='<f4', count=c * 3, offset=oo).astype(np.float64)
            pn = np.frombuffer(bn, dtype='<f4', count=c * 3, offset=on).astype(np.float64)
            out[on:on + c * 12] = (po + s * (pn - po)).astype('<f4').tobytes()
        open(d + '/' + f, 'wb').write(bytes(out))
        faces, turn = rib_turn.turns(d + '/' + f, 0.21 if tier == 'rough' else 0.29, 1.0)
        ribs.append('%d (%.1f)' % ((turn > 34.0).sum(), turn.max()))
    r = subprocess.run([sys.executable, ROOT + '/pipeline/look/bench/hands_tools/mesh_dents.py', d, '0.8', '30'], capture_output=True, text=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1'))
    cnt = {}
    for line in r.stdout.split('\n'):
        if 'dents 30 mm or longer:' in line:
            tail = line.split('dents 30 mm or longer:')[1].strip()
            cnt[line.split()[0]] = tail[:40]
    print('%.2f | %.2f | %s | %s' % (s, 4.8 * s, ', '.join(ribs), ' ; '.join(cnt.get(f, '?') for f in FILES)))
