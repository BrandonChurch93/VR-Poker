"""wall.py <head.glb> <out.glb>: a trial, in /tmp only. The skin the file names behind the LOWER lip is laid as a wall under the lip's crest:
at the laugh's peak (behind_px.json's laughPeak shapes), a point of it that stands b behind the crest of its own column stands at least
max(LEAST, TAN * b) under that crest; a point above that goes straight down by the difference, and the same step is made in its rest place. The step is whole to FULL behind the crest and fades to none at FAR.
No shape's move changes, no point is added."""
import sys, json, struct, os, numpy as np
sys.path.insert(0, '/tmp/vh/fl'); import geo
src, dst = sys.argv[1:3]; TAN = float(os.environ.get('TAN', '1.43')); LEAST = float(os.environ.get('LEAST', '0.0005')); COL = 0.0015; FULL = float(os.environ.get('FULL', '0.003')); FAR = float(os.environ.get('FAR', '0.008')); CAP = float(os.environ.get('CAP', '0.008'))
H = geo.load(src); K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/behind_px.json'))['faces']['laughPeak']['shapes']
P0 = H['P']; P = P0.copy()
for n, w in K.items(): P += w * H['T'][n]
part = H['part']; sb = np.zeros(len(P), bool); sb[np.array(H['ex']['skinBehindTheLips'], int)] = True; sb &= part == 0; low = H['T']['jawOpen'][:, 1] < -0.008
front = np.nonzero((part == 0) & ~sb & low)[0]; pts = np.nonzero(sb & low)[0]; step = np.zeros(len(P)); o = np.argsort(P[front, 0]); fx = P[front[o], 0]
for i in pts:
    a, b = np.searchsorted(fx, [P[i, 0] - COL, P[i, 0] + COL]); f = front[o[a:b]]
    if not len(f): continue
    f = f[np.abs(P[f, 2] - P[i, 2]) < 0.012]                      # the lip before it, not the chin
    if not len(f): continue
    k = f[np.argmax(P[f, 1])]; back = P[k, 2] - P[i, 2]
    if back < -0.0002: continue                                     # before the crest: the lip's own roll, left
    need = P[k, 1] - max(LEAST, TAN * max(back, 0)); step[i] = min(max(P[i, 1] - need, 0), CAP) * float(np.clip((FAR - back) / (FAR - FULL), 0, 1))
print('points of the skin behind the lower lip:', len(pts), '| stepped down:', int((step > 1e-6).sum()), '| step mm middle %.2f most %.2f' % (np.median(step[step > 1e-6]) * 1e3, step.max() * 1e3), '| at the cap:', int((step >= CAP - 1e-9).sum()))
raw = bytearray(open(src, 'rb').read()); g = H['g']; jl = struct.unpack_from('<I', raw, 12)[0]; b0 = 20 + jl + 8; ac = g['accessors'][H['pr']['attributes']['POSITION']]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
assert ac['componentType'] == 5126 and bv.get('byteStride') in (None, 12)
Q = np.frombuffer(bytes(raw), '<f4', ac['count'] * 3, off).reshape(-1, 3).copy(); Q[:, 1] -= step.astype('<f4'); assert Q[:, 1].min() >= ac['min'][1]; raw[off:off + Q.nbytes] = Q.tobytes(); open(dst, 'wb').write(bytes(raw))
