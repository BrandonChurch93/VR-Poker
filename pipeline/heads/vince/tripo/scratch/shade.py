# shade.py <x0> <x1> <z0> <z1> <out.png> [px/mm]: the skin's front faces, flat-shaded from the upper left, sculpt frame mm, 5 mm grid
import sys, numpy as np
from PIL import Image, ImageDraw
x0,x1,z0,z1=map(float,sys.argv[1:5]); out=sys.argv[5]; k=float(sys.argv[6]) if len(sys.argv)>6 else 14
d=np.load('/home/user/workspace/VR-Poker/out/work/vince_head/head.npz', allow_pickle=True)
V=d['verts']*1e3; V[:,2]+=4; part=d['part']; P=d['polys']
im=Image.new('RGB',(int((x1-x0)*k),int((z1-z0)*k)),(255,255,255)); dr=ImageDraw.Draw(im)
L=np.array([-0.35,-0.75,0.55]); L/=np.linalg.norm(L)
sel=[]
for p in P:
    p=[i for i in p if i>=0]
    if part[p[0]]!='skin': continue
    c=V[p].mean(0)
    if x0-3<c[0]<x1+3 and z0-3<c[2]<z1+3 and c[1]<10:
        n=np.cross(V[p[1]]-V[p[0]],V[p[2]]-V[p[0]]); n/=np.linalg.norm(n)+1e-12
        if n[1]>0: n=-n if False else n
        sel.append((c[1],p,n))
for cy,p,n in sorted(sel,key=lambda s:-s[0]):
    s=abs(float(n@L)); g=int(40+215*s**1.5)
    dr.polygon([((V[i][0]-x0)*k,(z1-V[i][2])*k) for i in p],fill=(g,g,g))
x=int(x0//5*5)
while x<=x1:
    dr.line([((x-x0)*k,0),((x-x0)*k,im.height)],fill=(0,160,255) if x%10==0 else (255,200,120)); dr.text(((x-x0)*k+2,2),str(x),fill=(255,0,0)); x+=5
z=int(z0//5*5)
while z<=z1:
    dr.line([(0,(z1-z)*k),(im.width,(z1-z)*k)],fill=(0,160,255) if z%10==0 else (255,200,120)); dr.text((2,(z1-z)*k+2),str(z),fill=(255,0,0)); z+=5
im.save(out)
