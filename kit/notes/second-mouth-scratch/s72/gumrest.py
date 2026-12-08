import numpy as np, json, sys
sys.path.insert(0,'/tmp/s72'); from glb import mesh, load
sh=json.load(open('/tmp/hd/shapes.json'))
for f in sys.argv[1:]:
    p='/tmp/hd/%s.rough.glb'%f; j,_=load(p); h=mesh(p,'head'); tu=mesh(p,'teeth_upper')
    names=h['names'] or j['meshes'][2].get('extras',{}).get('targetNames',[])
    P=h['P']; pt=h['part']; g=pt==4; up=g&(P[:,1]>-0.0905)
    print(f,'gum verts',g.sum(),'y %.4f..%.4f'%(P[g,1].min(),P[g,1].max()),'upper (y>-0.0905)',up.sum(),'x %.4f..%.4f z %.4f..%.4f y %.4f..%.4f'%(P[up,0].min(),P[up,0].max(),P[up,2].min(),P[up,2].max(),P[up,1].min(),P[up,1].max()))
    d=np.zeros_like(P); used=0
    for k,v in sh.items():
        if k in names and v: d+=v*h['T'][names.index(k)]; used+=1
    print('  laugh (%d shapes of %d named) moves gum verts by max %.2f mm; teeth_upper targets %s'%(used,len(names),np.abs(d[g]).max()*1000, tu['names']))
    T=tu['P']; print('  teeth_upper y %.4f..%.4f z front %.4f'%(T[:,1].min(),T[:,1].max(),T[:,2].max()))
    I=h['I']; tri=I[(pt[I]==4).all(1)]; c=P[tri].mean(1); n=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]); a=np.linalg.norm(n,axis=1); n=n/np.maximum(a[:,None],1e-12)
    upt=c[:,1]>-0.0905
    print('  all-gum triangles',len(tri),'upper',upt.sum(),'; upper facing: forward(nz>0.5) %d, back(nz<-0.5) %d, down(ny<-0.5) %d, up(ny>0.5) %d, sideways(|nx|>0.5) %d'%((n[upt,2]>0.5).sum(),(n[upt,2]<-0.5).sum(),(n[upt,1]<-0.5).sum(),(n[upt,1]>0.5).sum(),((np.abs(n[upt,0])>0.5)).sum()))
    print('  x band mm | teeth front z, teeth top y (front 3 mm) | gum front z, gum y low..high | gum front ahead of teeth front mm | gum low below teeth top mm')
    for x0 in range(-32,32,8):
        mt=(T[:,0]*1000>=x0)&(T[:,0]*1000<x0+8); mg=up&(P[:,0]*1000>=x0)&(P[:,0]*1000<x0+8)
        if not mt.any() or not mg.any(): print('   %4d..%4d teeth %d gum %d'%(x0,x0+8,mt.sum(),mg.sum())); continue
        zf=T[mt,2].max(); top=T[mt&(T[:,2]>zf-0.003),1].max()
        print('   %4d..%4d | %.4f %.4f | %.4f %.4f..%.4f | %+.1f | %+.1f'%(x0,x0+8,zf,top,P[mg,2].max(),P[mg,1].min(),P[mg,1].max(),(P[mg,2].max()-zf)*1000,(top-P[mg,1].min())*1000))
