import sys, json, numpy as np
src=open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/facings_trial/bypart.py').read().split("a,b=sys.argv")[0]; exec(src)
P0=json.load(open('/home/user/workspace/VR-Poker/'+sys.argv[2])) if len(sys.argv)>2 else None
def smooth(P,idx,group):
    n=len(P); N=np.zeros((n,3)); t=idx.reshape(-1,3).astype(int); f=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]])
    for k in range(3): np.add.at(N,group[t[:,k]],f)
    N=N[group]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12), f/np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-12), t
for tier in ('film','rough'):
    at,T,idx,imgs,n=load('%s/vince-head.%s.glb'%(sys.argv[1],tier)); part=at['_PART'].ravel().round().astype(int); P=at['POSITION']; N=at['NORMAL']
    key=np.round(P*1e6).astype(np.int64); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); group=first[inv.ravel()]
    ut=P[part==1]; cx=ut[:,0].mean(); top=ut[:,1].max(); zf=ut[:,2].max()
    lip=(part==0)&(abs(P[:,0]-cx)<0.035)&(P[:,1]>top-0.012)&(P[:,1]<top+0.028)&(P[:,2]>zf-0.004)
    print(tier,'upper teeth cx %.4f top %.4f front z %.4f; skin points in the box over the row: %d'%(cx,top,zf,lip.sum()))
    S,F,t=smooth(P,idx,group); ang=np.degrees(np.arccos(np.clip((S*N).sum(1),-1,1)))
    print('  rest: file facing against the triangles\' own (area-weighted, joined at one place): median %.2f deg, 90th %.2f, greatest %.2f'%(np.median(ang[lip]),np.percentile(ang[lip],90),ang[lip].max()))
    # points at one place with facings that differ
    d=np.degrees(np.arccos(np.clip((N*N[group]).sum(1),-1,1))); print('  points in the box that share a place with another: %d; of them facing apart by over 1 deg: %d (greatest %.1f)'%(int((lip&(group!=np.arange(len(P)))).sum()),int((lip&(d>1)).sum()),d[lip].max()))
    # triangle size
    tl=lip[t].all(1); e=np.linalg.norm(P[t[tl][:,0]]-P[t[tl][:,1]],axis=1); print('  triangles wholly in the box: %d, edge median %.2f mm, greatest %.2f mm'%(tl.sum(),np.median(e)*1e3,e.max()*1e3))
    # the laugh laid
    if P0:
        w=P0; Q=P.copy(); used=[]
        for nm,v in w.items():
            if nm in T and v: Q=Q+v*T[nm]; used.append((nm,v))
        S2,F2,_=smooth(Q,idx,group); turn=np.degrees(np.arccos(np.clip((S2*S).sum(1),-1,1)))
        print('  the laugh laid (%d shapes): the triangles\' facing turns from rest by median %.2f deg, 90th %.2f, greatest %.2f in the box'%(len(used),np.median(turn[lip]),np.percentile(turn[lip],90),turn[lip].max()))
        # how flat: angle between a triangle's own facing and its points' smooth facings, rest and laugh
        for nmm,(SS,FF) in {'rest':(S,F),'laugh':(S2,F2)}.items():
            a=np.degrees(np.arccos(np.clip((SS[t[tl]]*FF[tl][:,None,:]).sum(2),-1,1))); print('  %s: a triangle\'s facing against its points\' facings: median %.2f deg, 90th %.2f, greatest %.2f'%(nmm,np.median(a),np.percentile(a,90),a.max()))
        # neighbouring triangles' dihedral
        from collections import defaultdict
        ed=defaultdict(list)
        for ti in np.nonzero(tl)[0]:
            g3=group[t[ti]]
            for k in range(3): ed[tuple(sorted((g3[k],g3[(k+1)%3])))].append(ti)
        for nmm,FF in (('rest',F),('laugh',F2)):
            dh=[np.degrees(np.arccos(np.clip((FF[v[0]]*FF[v[1]]).sum(),-1,1))) for v in ed.values() if len(v)==2]; dh=np.array(dh)
            print('  %s: angle between two triangles at a shared edge: median %.2f deg, 90th %.2f, greatest %.2f, over 20 deg: %d of %d'%(nmm,np.median(dh),np.percentile(dh,90),dh.max(),int((dh>20).sum()),len(dh)))
