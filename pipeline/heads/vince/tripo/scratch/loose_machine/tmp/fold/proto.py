# folds at the laugh as deepened own creases: relief of the rest skin against its smoothed self, pressed in further
import sys, json, numpy as np; sys.path.insert(0,'/tmp/vh'); sys.path.insert(0,'/tmp/vh/eye'); import tgt, lab
from scipy.sparse import coo_matrix
glb, out = sys.argv[1:3]; K = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}
k_s = K.get('smooth', 12); amp = K.get('amp', 2.0); cap = K.get('capM', 0.0015)
j, names, prims = tgt.head(glb); p = prims[0]
P0 = p['POSITION'].astype(np.float64); tri = p['idx'].astype(np.int64).reshape(-1,3); part = p['_PART'].reshape(-1)
_, winv = np.unique(np.round(P0, 6), axis=0, return_inverse=True); winv = winv.reshape(-1); nW = winv.max()+1
first = np.zeros(nW, dtype=np.int64); first[winv] = np.arange(len(P0)); Yw = P0[first]
sk = tri[(part[tri] == 0).all(1)]; e = winv[sk]
A = coo_matrix((np.ones(len(e)*6), (np.r_[e[:,0],e[:,1],e[:,1],e[:,2],e[:,2],e[:,0]], np.r_[e[:,1],e[:,0],e[:,2],e[:,1],e[:,0],e[:,2]])), shape=(nW,nW)).tocsr(); A.data[:] = 1
deg = np.asarray(A.sum(1)).ravel(); on = deg > 0
S = Yw.copy()
for _ in range(k_s):
    S[on] = 0.5*S[on] + 0.5*(A @ S)[on]/deg[on,None]
fn = np.cross(Yw[e[:,1]]-Yw[e[:,0]], Yw[e[:,2]]-Yw[e[:,0]]); nk = np.zeros((nW,3))
for c in range(3): np.add.at(nk, e[:,c], fn)
n = nk/np.maximum(np.linalg.norm(nk,axis=1),1e-20)[:,None]
r = ((Yw - S)*n).sum(1)
for _ in range(K.get('even', 2)):
    r[on] = 0.5*r[on] + 0.5*(A @ r)[on]/deg[on]
balls = {nd['name'][-1]: np.array(nd['translation']) for nd in j['nodes'] if nd.get('name','').startswith('eyeball_')}
ramp = lambda x: (lambda t: t*t*(3-2*t))(np.clip(x,0,1))
off = np.zeros((nW,3)); rec = {}
for s, sg in (('L',1.0),('R',-1.0)):
    c = balls[s]; q = Yw - c; a = sg*q[:,0]
    cx, cy = K.get('centreMm', [38, -3]); rx, ry = K.get('halfMm', [16, 22]); ed = K.get('edgeMm', 6)
    # window: an ellipse outward of the outer corner, in front of the ear
    dd = np.sqrt(((a*1e3-cx)/rx)**2 + ((q[:,1]*1e3-cy)/ry)**2)
    win = ramp((1-dd)*min(rx,ry)/ed) * on * (Yw[:,2] > c[2]-0.03)
    room = np.maximum(np.linalg.norm(q,axis=1) - (0.028+0.0004), 0)
    d = np.minimum(np.clip(-amp*r, -K.get('outM', 0.0), cap)*win, room)
    off -= n*d[:,None]
    m = win > 0.5
    rec[s] = {'pointsInWindow': int(m.sum()), 'reliefMm p5 p25 p50 p75 p95': [round(float(x)*1e3,2) for x in np.percentile(r[m],[5,25,50,75,95])], 'movedOver0.2mm': int((d>0.0002).sum()), 'mostMm': round(float(d.max())*1e3,2)}
print(json.dumps(rec))
np.save(out, off[winv])
