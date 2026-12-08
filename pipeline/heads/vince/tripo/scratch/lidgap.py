import sys, json, numpy as np; sys.path.insert(0,'/tmp/vh'); import tgt
glb, laugh = sys.argv[1:3]; picks = sys.argv[3:]
j,names,prims = tgt.head(glb); p = prims[0]; P0 = p['POSITION'].astype(np.float64); tri = p['idx'].astype(np.int64); part = p['_PART'].reshape(-1)
L = json.load(open(laugh))['picks']; R = 0.028
balls = {n['name'][-1]: np.array(n['translation']) for n in j['nodes'] if n.get('name','').startswith('eyeball_')}
def gap(shapes):
    P = P0.copy()
    for k,w in shapes.items():
        if k in p['tg']: P += w * p['tg'][k]
    out = {}
    for s,c in balls.items():
        res = {}
        for dx in (-0.006, 0.0, 0.006):
            x = c[0] + dx; ys = c[1] + np.arange(-0.022, 0.022, 0.00005)
            t = tri[(part[tri] == 0).all(1)]; a,b,cc = P[t[:,0]],P[t[:,1]],P[t[:,2]]
            keep = (np.minimum(np.minimum(a[:,0],b[:,0]),cc[:,0]) <= x) & (np.maximum(np.maximum(a[:,0],b[:,0]),cc[:,0]) >= x) & (np.maximum(np.maximum(a[:,2],b[:,2]),cc[:,2]) > c[2])
            a,b,cc = a[keep],b[keep],cc[keep]
            # ray origin (x, y, +inf) direction -z: barycentric in xy
            v0 = (b-a)[:,:2]; v1 = (cc-a)[:,:2]; den = v0[:,0]*v1[:,1]-v0[:,1]*v1[:,0]
            zs = np.full(len(ys), -np.inf)
            for i,y in enumerate(ys):
                q = np.array([x,y]) - a[:,:2]; u = (q[:,0]*v1[:,1]-q[:,1]*v1[:,0])/np.where(den==0,1e-30,den); v = (v0[:,0]*q[:,1]-v0[:,1]*q[:,0])/np.where(den==0,1e-30,den)
                hit = (u>=0)&(v>=0)&(u+v<=1)&(den!=0)
                if hit.any(): zs[i] = (a[hit,2] + u[hit]*(b[hit,2]-a[hit,2]) + v[hit]*(cc[hit,2]-a[hit,2])).max()
            rho2 = dx*dx + (ys-c[1])**2; zb = np.where(rho2 < R*R, c[2] + np.sqrt(np.maximum(R*R-rho2,0)), -np.inf)
            seen = zb > zs
            # the opening: the run of ball-first rays nearest the ball's middle height
            idx = np.where(seen)[0]
            if not len(idx): res[f'{dx*1e3:+.0f}mm'] = 0.0; continue
            runs = np.split(idx, np.where(np.diff(idx) > 1)[0]+1); best = max(runs, key=len)
            res[f'{dx*1e3:+.0f}mm'] = round(len(best)*0.05, 2)
        out[s] = res
    return out
print('rest', gap({}))
for k in picks: print(k, gap(L[k]['shapes']))
