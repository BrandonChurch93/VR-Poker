import sys, numpy as np
sys.path.insert(0,'/tmp/draft')
import tape_probe as P
def run(path, lifts):
    j,b=P.load(path)
    rail=P.mesh(j,b,'table.rail'); 
    rv=np.vstack([v for v,f in rail]); rf=np.vstack([f+sum(len(v2) for v2,_ in rail[:k]) for k,(v,f) in enumerate(rail)])
    nd=[n for n in j['nodes'] if n.get('name')=='table.rail.tape'][0]
    pr=j['meshes'][nd['mesh']]['primitives'][0]
    tv=P.acc(j,b,pr['attributes']['POSITION']); tn=P.acc(j,b,pr['attributes']['NORMAL']); tf=P.acc(j,b,pr['indices']).astype(int).reshape(-1,3)
    assert 'translation' not in nd and 'scale' not in nd and 'rotation' not in nd, nd
    # is the normal outward (away from the rail)? the tape's own face normals against vertex normals
    fn=np.cross(tv[tf[:,1]]-tv[tf[:,0]],tv[tf[:,2]]-tv[tf[:,0]]); fn/=np.linalg.norm(fn,axis=1)[:,None]
    print(path,'vertex normal . face normal: least %.3f'%min((tn[tf[:,k]]*fn).sum(1).min() for k in range(3)), 'normals up share %.2f'%(tn[:,1]>0).mean())
    lo=tv.min(0)-0.01; hi=tv.max(0)+0.01
    samples=[]
    K=16
    for tri in rf:
        a,b_,c=rv[tri]
        if (np.maximum(np.maximum(a,b_),c)<lo).any() or (np.minimum(np.minimum(a,b_),c)>hi).any(): continue
        n=np.cross(b_-a,c-a); ln=np.linalg.norm(n)
        if ln<1e-12: continue
        n/=ln
        for i in range(K+1):
            for k in range(K+1-i):
                u=i/K; v=k/K; samples.append((a*(1-u-v)+b_*u+c*v,n))
    Pp=np.array([s[0] for s in samples]); Nn=np.array([s[1] for s in samples])
    for L in lifts:
        V=tv+tn*L
        T0=V[tf[:,0]];T1=V[tf[:,1]];T2=V[tf[:,2]]
        e1=T1-T0; e2=T2-T0
        best=np.full(len(Pp),np.nan)
        for ti in range(len(tf)):
            h=np.cross(Nn,e2[ti]); det=(h*e1[ti]).sum(1); ok=np.abs(det)>1e-12
            inv=np.where(ok,1/np.where(ok,det,1),0)
            s=Pp-T0[ti]; u=(s*h).sum(1)*inv; q=np.cross(s,e1[ti]); v=(q*Nn).sum(1)*inv; t=(q*e2[ti]).sum(1)*inv
            hit=ok&(u>=-1e-9)&(v>=-1e-9)&(u+v<=1+1e-9)&(np.abs(t)<0.02)
            upd=hit&(np.isnan(best)|(np.abs(t)<np.abs(best)))
            best[upd]=t[upd]
        t=best[~np.isnan(best)]
        if np.median(t)<0: t=-t
        print(' lift %.2f mm: %d samples under the tape; tape over the rail, mm: least %.3f, median %.3f, most %.3f; rail over the tape in %d samples (%.2f%%)'%(L*1000,len(t),t.min()*1000,np.median(t)*1000,t.max()*1000,(t<0).sum(),100*(t<0).mean()))
run('public/models/table/table.rough.glb',[0,0.0005,0.0008,0.0010,0.0012,0.0015])
run('public/models/table/table.film.glb',[0,0.0010])
