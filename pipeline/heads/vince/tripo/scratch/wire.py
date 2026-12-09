# wire.py <x0> <x1> <z0> <z1> <out.png> [scale px/mm]: the skin's edges in the front view (sculpt frame mm), shaded by depth
import sys, numpy as np
from PIL import Image, ImageDraw
x0,x1,z0,z1=map(float,sys.argv[1:5]); out=sys.argv[5]; k=float(sys.argv[6]) if len(sys.argv)>6 else 30
d=np.load('/home/user/workspace/VR-Poker/out/work/vince_head/head.npz', allow_pickle=True)
V=d['verts']*1e3; V[:,2]+=4; part=d['part']; P=d['polys']
im=Image.new('RGB',(int((x1-x0)*k),int((z1-z0)*k)),(255,255,255)); dr=ImageDraw.Draw(im)
def px(p): return ((p[0]-x0)*k,(z1-p[2])*k)
# normals to keep the front-facing faces
polys=[[i for i in p if i>=0] for p in P if part[p[0]]=='skin']
ymin,ymax=None,None
sel=[]
for p in polys:
    c=V[p].mean(0)
    if x0-3<c[0]<x1+3 and z0-3<c[2]<z1+3 and c[1]<0.0:
        n=np.cross(V[p[1]]-V[p[0]],V[p[2]]-V[p[0]])
        sel.append((c[1],p,n[1]))
ys=[s[0] for s in sel]; lo,hi=min(ys),max(ys)
for cy,p,ny in sorted(sel,key=lambda s:-s[0]):
    g=int(255*(1-(cy-lo)/(hi-lo+1e-9)))  # nearer = lighter
    col=(g,g,255) if ny>0 else (255,g,g)   # facing back = red
    dr.polygon([px(V[i]) for i in p],fill=(g,g,g) if ny<=0 else (255,160,160),outline=(0,90,200))
im.save(out); print(lo,hi,len(sel))
