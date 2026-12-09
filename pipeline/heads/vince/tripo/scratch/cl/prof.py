import sys; sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/tmp/vh/aa'); sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import numpy as np, json, cam, soft, var, mouth_read as mr
for tier in ('film','rough'):
    glb='/tmp/vh/fl/sh/m3/vince-head.%s.glb'%tier; P,Q,part,tris,sb=cam.posed(glb); _,_,_,T,_,names=soft.load(glb); J=T('jawOpen'); g=mr.load(glb); h=g['head']; N=g['acc'](g['json']['meshes'][h['node']['mesh']]['primitives'][0]['attributes']['NORMAL']).astype(float)
    grp,sbg,lineg,frontg,nbl,nbf,G=var.topo(P,part,tris,sb); up=J[:,1]>-0.008
    L=np.nonzero(lineg&up&(grp==np.arange(len(P))))[0]; L=L[np.argsort(P[L,0])]; print(tier,'upper line\'s own places',len(L),'x %.4f to %.4f'%(P[L,0].min(),P[L,0].max()),'y %.4f to %.4f'%(P[L,1].min(),P[L,1].max()),'z %.4f to %.4f'%(P[L,2].min(),P[L,2].max()))
    F=np.nonzero(frontg&up&(grp==np.arange(len(P))))[0]; print('   rim (before the line, sharing a triangle with it):',len(F))
    skin=(part==0)&~sbg[grp]&up&(grp==np.arange(len(P)))&(P[:,0]>P[L,0].min())&(P[:,0]<P[L,0].max())&(P[:,2]>0.02)
    ly=np.interp(P[:,0],P[L,0],P[L,1]); lz=np.interp(P[:,0],P[L,0],P[L,2]); d=np.hypot(P[:,1]-ly,P[:,2]-lz); above=P[:,1]>ly-0.002
    for a,b in ((0,.001),(.001,.002),(.002,.003),(.003,.004),(.004,.005),(.005,.006),(.006,.008),(.008,.010),(.010,.014),(.014,.020),(.020,.030)):
        m=skin&above&(d>=a)&(d<b)
        if m.any(): print('   d %.3f to %.3f: %3d places | rest facing y mean %+.2f (least %+.2f) | rest y-lineY %+.4f z-lineZ %+.4f | laugh\'s move y %+.4f z %+.4f | jawOpen\'s move greatest %.5f'%(a,b,m.sum(),N[m,1].mean(),N[m,1].min(),(P[m,1]-ly[m]).mean(),(P[m,2]-lz[m]).mean(),(Q[m,1]-P[m,1]).mean(),(Q[m,2]-P[m,2]).mean(),np.linalg.norm(J[m],axis=1).max()))
    print('   the line\'s own: rest facing y mean %+.2f'%N[L,1].mean(), '| x of the line\'s places by tenths:',np.round(np.percentile(P[L,0],[0,10,25,50,75,90,100]),4).tolist())
