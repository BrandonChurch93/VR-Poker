# folds at the laugh as a fan of soft grooves from a point inside the outer corner; offsets at laugh weight 1
import sys, json, numpy as np; sys.path.insert(0,'/tmp/vh'); sys.path.insert(0,'/tmp/vh/eye'); import tgt, lab
from scipy.sparse import coo_matrix
glb, out = sys.argv[1:3]; K = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}
j, names, prims = tgt.head(glb); p = prims[0]
P0 = p['POSITION'].astype(np.float64); tri = p['idx'].astype(np.int64).reshape(-1,3); part = p['_PART'].reshape(-1)
_, winv = np.unique(np.round(P0, 6), axis=0, return_inverse=True); winv = winv.reshape(-1); nW = winv.max()+1
first = np.zeros(nW, dtype=np.int64); first[winv] = np.arange(len(P0)); Yw = P0[first]
sk = tri[(part[tri] == 0).all(1)]; e = winv[sk]
A = coo_matrix((np.ones(len(e)*6), (np.r_[e[:,0],e[:,1],e[:,1],e[:,2],e[:,2],e[:,0]], np.r_[e[:,1],e[:,0],e[:,2],e[:,1],e[:,0],e[:,2]])), shape=(nW,nW)).tocsr(); A.data[:] = 1
deg = np.asarray(A.sum(1)).ravel(); on = deg > 0
fn = np.cross(Yw[e[:,1]]-Yw[e[:,0]], Yw[e[:,2]]-Yw[e[:,0]]); nk = np.zeros((nW,3))
for c in range(3): np.add.at(nk, e[:,c], fn)
n = nk/np.maximum(np.linalg.norm(nk,axis=1),1e-20)[:,None]
S = Yw.copy()
for _ in range(12):
    S[on] = 0.5*S[on] + 0.5*(A @ S)[on]/deg[on,None]
rel = ((Yw - S)*n).sum(1)
balls = {nd['name'][-1]: np.array(nd['translation']) for nd in j['nodes'] if nd.get('name','').startswith('eyeball_')}
ramp = lambda x: (lambda t: t*t*(3-2*t))(np.clip(x,0,1))
off = np.zeros((nW,3)); rec = {}
cm = K.get('cornerMm', [27, -3]); oin = K.get('originInM', 0.014); r0, r1, r2, r3 = K.get('reachM', [0.017, 0.022, 0.036, 0.046]); lo, hi = K.get('anglesDeg', [-36, 34]); ed = K.get('angleEdgeDeg', 8)
every = K.get('everyDeg', 14); depth = K.get('depthM', 0.0012); outs = K.get('outShare', 0.35)
for s, sg in (('L',1.0),('R',-1.0)):
    c = balls[s]
    cand = np.where(on & (Yw[:,2] > c[2]))[0]
    dxy = np.hypot(Yw[cand,0] - (c[0] + sg*cm[0]*1e-3), Yw[cand,1] - (c[1] + cm[1]*1e-3)); nearc = cand[dxy < dxy.min() + 0.0015]; c0 = Yw[nearc[np.argmax(Yw[nearc,2])]]
    q = Yw - c0; a = sg*q[:,0]; arc = np.where(a > 0, np.hypot(a, q[:,2]), a) + oin; rho = np.hypot(arc, q[:,1]); th = np.degrees(np.arctan2(q[:,1], arc))
    win = ramp((rho-r0)/(r1-r0)) * ramp((r3-rho)/(r3-r2)) * ramp((th-(lo-ed))/ed) * ramp(((hi+ed)-th)/ed) * on * (np.linalg.norm(q,axis=1) < r3*1.5) * (arc > 0)
    wave = lambda f: np.cos(2*np.pi*(th-f)/every)                       # +1 on a groove's line
    firsts = np.arange(0.0, every, 1.0); fit = [float((win*wave(f)*(-rel)).sum()) for f in firsts]; f0 = float(firsts[int(np.argmax(fit))])
    w = wave(f0); d = depth*win*np.where(w > 0, w, outs*w)             # in on the grooves, a little out on the ridges
    room = np.maximum(np.linalg.norm(Yw - c, axis=1) - (0.028+0.0004), 0); d = np.minimum(d, room)
    off -= n*d[:,None]
    rec[s] = {'cornerMm': [round(float(x)*1e3,1) for x in c0], 'firstGrooveDeg': f0, 'fitOfPhases': [round(min(fit)*1e6,1), round(max(fit)*1e6,1)], 'points': int((win > 0.5).sum())}
print(json.dumps(rec)); np.save(out, off[winv])
