import sys, json, numpy as np
sys.path.insert(0,'/tmp/k/slab')
from glb import *
from PIL import Image
def load(label,tier,pose,bodydir):
    g=Glb(f'{bodydir}/sal-body.{tier}.glb'); m=g.mesh('sal_shirt' if tier=='film' else 'sal_body')
    lab=islands(m['POSITION'],m['idx'])
    d=json.load(open(f'o/{label}/{tier}.{pose}.tri.json')); w,h=d['w'],d['h']
    ids=np.frombuffer(open(f'o/{label}/{tier}.{pose}.tri.rgb','rb').read(),np.uint8).reshape(h,w,3).astype(np.int64)
    tid=ids[...,0]+ids[...,1]*256+ids[...,2]*65536-1
    kind=np.asarray(Image.open(f'o/{label}/{tier}.{pose}.id.png').convert('RGB'))
    lit=np.asarray(Image.open(f'o/{label}/{tier}.{pose}.png').convert('RGB'))
    return m,lab,d,tid,kind,lit
if __name__=='__main__':
    label,tier,pose,bodydir,x0,y0,x1,y1=sys.argv[1:9]; x0,y0,x1,y1=map(int,(x0,y0,x1,y1))
    m,lab,d,tid,kind,lit=load(label,tier,pose,bodydir)
    sub=tid[y0:y1,x0:x1]; P=m['POSITION']
    isl={}
    for t in np.unique(sub[sub>=0]):
        n=int((sub==t).sum()); isl.setdefault(int(lab[t]),[]).append((n,int(t)))
    for l,ts in sorted(isl.items(), key=lambda kv:-sum(n for n,_ in kv[1])):
        tt=[t for _,t in ts]; v=P[np.unique(m['idx'][tt])]
        ys,xs=np.nonzero(np.isin(sub,tt))
        print(f'  island {l}: {sum(n for n,_ in ts)} px in {len(ts)} triangles; px x {xs.min()+x0}-{xs.max()+x0}, y {ys.min()+y0}-{ys.max()+y0}; at rest x {v[:,0].min():.3f}..{v[:,0].max():.3f}, y {v[:,1].min():.3f}..{v[:,1].max():.3f}, z {v[:,2].min():.3f}..{v[:,2].max():.3f}')
