import sys, numpy as np
sys.path.insert(0,'/tmp/draft')
from tape_probe import load, mesh
for f in ['public/models/table/table.rough.glb','public/models/table/table.film.glb']:
    j,b=load(f)
    fv,ff=mesh(j,b,'table.felt')[0]
    lv,lf=mesh(j,b,'table.the-line')[0]
    A=fv[ff[:,0]];B=fv[ff[:,1]];C=fv[ff[:,2]]
    # sample the line's faces (centres and corners), vertical ray down to the felt
    pts=np.vstack([lv, (lv[lf[:,0]]+lv[lf[:,1]]+lv[lf[:,2]])/3])
    e1=B-A;e2=C-A
    den=e1[:,0]*e2[:,2]-e1[:,2]*e2[:,0]
    out=[]
    for p in pts:
        dx=p[0]-A[:,0];dz=p[2]-A[:,2]
        u=(dx*e2[:,2]-dz*e2[:,0])/den; v=(e1[:,0]*dz-e1[:,2]*dx)/den
        ok=(np.abs(den)>1e-14)&(u>=-1e-9)&(v>=-1e-9)&(u+v<=1+1e-9)
        if ok.any():
            y=(A[:,1]+u*e1[:,1]+v*e2[:,1])[ok].max()
            out.append(p[1]-y)
    out=np.array(out)
    print(f, 'felt tris',len(ff),'line tris',len(lf),'samples',len(out),'line over felt mm: least %.3f most %.3f; samples under the felt %d; within 0.05 mm of it %d'%(out.min()*1000,out.max()*1000,(out<0).sum(),(np.abs(out)<5e-5).sum()))
    mats=[m['name'] for m in j['materials']]
    felt=[m for m in j['materials'] if m['name']=='table.felt.mat'][0]
    print('  felt material textures:', [k for k in felt.get('pbrMetallicRoughness',{}) if 'Texture' in k], [k for k in felt if 'Texture' in k])
