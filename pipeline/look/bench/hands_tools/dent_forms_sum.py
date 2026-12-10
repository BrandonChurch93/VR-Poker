# A SUM, not a build (the lead's B5890 (3)): the sleeve's dent pass in other forms, laid on /tmp copies of the standing
# hand files' cloth and read with the two committed tools' own sums (rib_turn.turns, mesh_dents.py).
#
# How a form is laid: each cloth point's angle round the arm (th) and place along it (sl_t), and the share of the fold
# it takes (g under the hem, SLEEVE_FAR_FOLD past the first part), are read off its picture place as build_hands.py
# sets them; the point moves by the form's depth there along its own spoke. The spokes' map into the file is fitted on
# the one dent build that exists (b96314da against ad2d9f1e) and the fit's worst miss is printed (CHECK). The
# triangles are that build's. Nothing is written to the tree; no bar is called MET on this.
#
#   python3 forms.py CHECK | python3 forms.py FORM
import json, math, os, struct, subprocess, sys
import numpy as np
ROOT = '/home/user/workspace/VR-Poker'
sys.path.insert(0, ROOT + '/pipeline/look/bench/hands_tools')
sys.path.insert(0, ROOT + '/pipeline/blender/hands')
import rib_turn
from swap_sheets import read
import swap_cloth as SC

FILES = ['left-hand.rough.glb', 'right-hand.rough.glb', 'left-hand.film.glb', 'right-hand.film.glb']
FSF = 28.0 / 134.0
CUFF_LEN, SPAN, FAR_SPAN, GATHER_IN = 0.048, 0.285 - 0.0565, 0.52 - 0.285, 0.020
PLACKET_TURN = 2.0 * math.pi * 9 / 28.0
RING_SL = {'rough': (0.794 / 14) / 0.8, 'film': (0.794 / 30) / 0.8}

def smooth01(x):
    x = np.clip(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x)

def rings(tier):
    R, RF = (30, 16) if tier == 'film' else (14, 1)
    out = []   # (v_uv, |dy|, sl_t, weight)
    for k in range(1, R + 1):
        u = k / float(R); v = 0.206 + u * 0.794
        out.append((v, 0.0555 + u * SPAN, (v - 0.20) / 0.80, float(smooth01(u * SPAN / GATHER_IN))))
    out.append((FSF, 0.0555 + SPAN, 1.0, 1.0))           # the first part's last ring, drawn a second time
    for k in range(1, RF + 1):
        u = k / float(RF)
        out.append((FSF + (1.0 - FSF) * u, 0.0555 + SPAN + u * FAR_SPAN, 1.0 + FAR_SPAN * u / SPAN, 1.0 if tier == 'film' else 0.0))
    out.append((0.0, out[-1][1], out[-1][2], out[-1][3]))   # the far end's cap: the last ring's points again, with no picture place
    return out

def glb_parts(path):
    b = open(path, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]
    return b, json.loads(b[20:20 + jl].decode('utf8')), 20 + jl + 8

def pos_at(j, bin_at, name):
    for m in j['meshes']:
        if m['name'] == name:
            a = j['accessors'][m['primitives'][0]['attributes']['POSITION']]; v = j['bufferViews'][a['bufferView']]
            return bin_at + v.get('byteOffset', 0) + a.get('byteOffset', 0), a['count']
    raise SystemExit('no mesh ' + name)

class Cloth:
    def __init__(self, f):
        self.f = f; side, tier = f.split('-')[0], f.split('.')[1]; self.side, self.tier = side, tier
        self.name = side + '_denim_cuff_mesh' if tier == 'film' else side + '_hand_mesh'
        j, b = read('/tmp/wp/dent/old/' + f); m = SC.meshes(j, b)[self.name]
        j2, b2 = read('/tmp/wp/dent/built/' + f); m2 = SC.meshes(j2, b2)[self.name]
        P = m['attrs']['POSITION'].astype(np.float64); uv = m['attrs']['TEXCOORD_0'].astype(np.float64)
        self.P = P; self.built = m2['attrs']['POSITION'].astype(np.float64)
        c = np.arange(len(P)) if tier == 'film' else np.where(np.round(m['attrs']['_PART'][:, 0]) == 1)[0]
        self.c = c
        if tier == 'film': u, v = uv[c, 0], 1.0 - uv[c, 1]
        else: u, v = (uv[c, 0] - 0.575) / 0.4, (0.9791666667 - uv[c, 1]) * 1.5
        along = P[c, 2] - 0.001                                  # the file's z is the arm's line, metres up the arm from the palm's base
        tab = rings(tier)
        sl = np.zeros(len(c)); w = np.zeros(len(c))
        for i in range(len(c)):
            best = None
            for (vv, dy, s, ww) in tab:
                if abs(v[i] - vv) < 1.5e-4 and abs(along[i] - dy) < 0.04:
                    if best is None or abs(along[i] - dy) < abs(along[i] - best[1]): best = (vv, dy, s, ww)
            if best is not None: sl[i], w[i] = best[2], best[3]
        th_p = (-math.radians(32.0) + PLACKET_TURN) if side == 'left' else (math.pi + math.radians(32.0) - PLACKET_TURN)
        th = (u - 0.5) * 2.0 * math.pi + th_p
        cap = np.where(v < 1e-4)[0]; rest = np.where(v >= 1e-4)[0]   # the cap's points hold no picture place: each takes its twin's
        for i in cap:
            k = rest[np.argmin(np.linalg.norm(P[c][rest] - P[c][i], axis=1))]
            th[i], sl[i], w[i] = th[k], sl[k], w[k]
        self.th = th; self.sl, self.w = sl, w
        self.a = (math.pi - self.th) if side == 'right' else self.th
        d = self.built[c] - P[c]
        base = dent(self.a, self.sl, FORMS['tip'], 0.0048, tier) * w
        X = np.stack([np.cos(self.th) * base, np.sin(self.th) * base], axis=1)
        self.A = np.linalg.lstsq(X, d, rcond=None)[0]             # 2 by 3: the spokes' map into the file
        self.miss = np.abs(X @ self.A - d).max(); self.moved = (np.linalg.norm(d, axis=1) > 1e-7).sum(); self.model_moved = (np.abs(base) > 1e-7).sum()
        self.spoke = np.stack([np.cos(self.th), np.sin(self.th)], axis=1) @ self.A
    def laid(self, form, depth):
        D = dent(self.a, self.sl, form, depth, self.tier) * self.w
        P = self.P.copy(); P[self.c] += self.spoke * D[:, None]
        return P, np.abs(D * np.linalg.norm(self.spoke, axis=1)).max()

def groove_mean(q):
    x = np.linspace(0, 2 * math.pi, 20001)[:-1]; return float(((np.cos(x / 2) ** 2) ** q).mean())

def dent_one(a, sl, form, depth):
    rnd, spr, q = form['round'], form['spr'], form['q']
    run = rnd * math.pi * spr
    phase = rnd * a + run * sl + 0.9 * np.sin(3.0 * a - 5.0 * sl + 1.0)
    groove = (0.5 + 0.5 * np.cos(phase)) ** q
    size = smooth01(0.5 + 0.5 * np.sin(2.0 * a + 9.0 * sl + 2.2))
    return -depth * (groove - form['mean']) * (0.6 + 0.4 * size)

def dent(a, sl, form, depth, tier):
    e = form.get('ease')
    if not e: return dent_one(a, sl, form, depth)
    dl = RING_SL[e]
    return 0.25 * dent_one(a, sl - dl, form, depth) + 0.5 * dent_one(a, sl, form, depth) + 0.25 * dent_one(a, sl + dl, form, depth)

def F(round=7, spr=1.5, q=2.0, ease=None):
    return {'round': round, 'spr': spr, 'q': q, 'ease': ease, 'mean': 0.375 if q == 2.0 else groove_mean(q)}

FORMS = {
    'tip': F(),
    'wide1.5': F(q=0.8161), 'wide2': F(q=0.3926), 'wide3_round3': F(round=3, q=1.158),
    'round6': F(round=6), 'round8': F(round=8), 'strips1.0': F(spr=1.0), 'strips2.0': F(spr=2.0),
    'ease_rough_ring': F(ease='rough'), 'ease_film_ring': F(ease='film'),
    'cosine_round7': F(q=1.0), 'wide1.5_round5': F(round=5, q=1.726), 'wide2_round4': F(round=4, q=1.502),
}

def write(cl, P, d):
    bn, jn, an = glb_parts('/tmp/wp/dent/built/' + cl.f); at, n = pos_at(jn, an, cl.name)
    out = bytearray(bn); out[at:at + n * 12] = P.astype('<f4').tobytes()
    os.makedirs(d, exist_ok=True); open(d + '/' + cl.f, 'wb').write(bytes(out))

def read_rows(cls, form, depth, d, ribs=True):
    far = []
    for cl in cls:
        P, mv = cl.laid(form, depth); write(cl, P, d); far.append(mv * 1000)
    r = subprocess.run([sys.executable, ROOT + '/pipeline/look/bench/hands_tools/mesh_dents.py', d, '0.8', '30'], capture_output=True, text=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE='1'))
    cnt = {}
    for line in r.stdout.split('\n'):
        if 'dents 30 mm or longer:' in line: cnt[line.split()[0]] = int(line.split('dents 30 mm or longer:')[1].split()[0])
    folds = [cnt[f] for f in FILES]
    rib = []
    if ribs:
        for cl in cls:
            _, turn = rib_turn.turns(d + '/' + cl.f, 0.21 if cl.tier == 'rough' else 0.29, 1.0); rib.append(((turn > 34.0).sum(), turn.max()))
    return folds, rib, max(far)

if __name__ == '__main__':
    name = sys.argv[1]; cls = [Cloth(f) for f in FILES]; d = '/tmp/wp/dent/forms/' + name
    if name == 'CHECK':
        for cl in cls: print(cl.f, 'cloth points', len(cl.c), 'moved in the build', cl.moved, 'by the sum', cl.model_moved, 'worst miss mm %.5f' % (cl.miss * 1000), 'spoke lengths %.4f %.4f' % (np.linalg.norm(cl.A[0]), np.linalg.norm(cl.A[1])))
        for dep in (0.0, 0.0048):
            folds, rib, far = read_rows(cls, FORMS['tip'], dep, d); print('tip form at %.2f mm: folds %s ribs %s farthest %.2f mm' % (dep * 1000, folds, ['%d (%.1f)' % x for x in rib], far))
        sys.exit(0)
    form = FORMS[name]; met = lambda fo: fo[0] >= 3 and fo[1] >= 3 and fo[2] >= 4 and fo[3] >= 4
    # the greatest depth, by steps of 0.12 mm, at which no edge turns the rib by more than 34 degrees on all four files
    last0 = None; dep = 0.00012
    while dep <= 0.0030:
        folds, rib, far = read_rows(cls, form, dep, d)
        if any(x[0] > 0 for x in rib): break
        last0 = (dep, folds, rib, far); dep += 0.00012
    print(name, 'ribs 0 on all four up to', 'none (red at 0.12 mm)' if last0 is None else '%.2f mm: folds %s most %s farthest %.2f mm' % (last0[0] * 1000, last0[1], ['%.1f' % x[1] for x in last0[2]], last0[3]), flush=True)
    # the least depth, by steps of 0.24 mm up to 12 mm, at which the fold row reads its bars
    dep = 0.00048; hit = None
    while dep <= 0.01201:
        folds, _, far = read_rows(cls, form, dep, d, ribs=False)
        if met(folds): hit = dep; break
        dep += 0.00024
    if hit is None:
        folds, rib, far = read_rows(cls, form, 0.012, d)
        print(name, 'fold row NOT at its bars up to 12 mm; at 12 mm: folds %s ribs %s farthest %.2f mm' % (folds, ['%d (%.1f)' % x for x in rib], far))
    else:
        folds, rib, far = read_rows(cls, form, hit, d)
        print(name, 'least depth %.2f mm: folds %s ribs over 34 %s farthest %.2f mm' % (hit * 1000, folds, ['%d (%.1f)' % x for x in rib], far))
