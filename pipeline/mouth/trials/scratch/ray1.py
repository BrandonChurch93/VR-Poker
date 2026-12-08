import sys; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth')
import numpy as np, glbio
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head'); P=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
part=np.round(np.asarray(d['attrs']['_PART'])[:,0]).astype(int); tp=part[F].max(1)
print('points',len(P),'tris',len(F),'part counts',np.bincount(tp), 'material', g['materials'][d['prim']['material']].get('doubleSided'), [n.get('name') for n in g['nodes']][:12])
hn=[n for n in g['nodes'] if n.get('name')=='head'][0]; print({k:v for k,v in hn.items() if k in('translation','rotation','scale','matrix')})
mi=d['mesh']['extras']['mouthInside']; L=mi['loopPoints']; loop=P[len(P)-L:]; print('loop box',np.round(loop.min(0)*1000,1),np.round(loop.max(0)*1000,1))
a,bb,c=P[F[:,0]],P[F[:,1]],P[F[:,2]]; e1=bb-a; e2=c-a; nrm=np.cross(e1,e2)
for yaw,pitch,x,y in ((0,0,-10,-140),(20,0,-10,-140),(20,-10,-10,-140),(-20,0,10,-140),(0,0,0,-125),(0,0,-25,-150)):
    r=np.radians(yaw); pp=np.radians(pitch); dd=np.array([-np.sin(r)*np.cos(pp),np.sin(pp),-np.cos(r)*np.cos(pp)]); oo=np.array([x/1000,y/1000,loop[:,2].mean()])-dd*0.3
    h=np.cross(dd,e2); det=(e1*h).sum(1); ok=np.abs(det)>1e-14
    with np.errstate(all='ignore'):
        f=1/det; s=oo-a; u=f*(s*h).sum(1); q=np.cross(s,e1); v=f*(q@dd); t=f*(e2*q).sum(1)
    hit=ok&(u>=0)&(v>=0)&(u+v<=1)&(t>0); idx=np.nonzero(hit)[0]; idx=idx[np.argsort(t[idx])]
    print((yaw,pitch,x,y),[(int(i),'faces' if nrm[i]@dd<0 else 'away',int(tp[i]),round(float(t[i]*1000-300),1)) for i in idx])
