# B5359 (5c): patches by the rule in rule.md. Usage: patch.py draw|read [shrinks.json]
import json,sys,math
from PIL import Image, ImageDraw
import numpy as np
L=json.load(open('/home/user/workspace/brand/b5359/landmarks.json'))
P={'mend':'/dev/shm/s16/c-mend/f33.png','z100':'/dev/shm/s16/c-z100/f33.png','v1':'/tmp/v1copy/V1.960.png'}
SH=json.load(open(sys.argv[2])) if len(sys.argv)>2 else {}
def boxes(k):
    E=np.array(L[k]['E'],float); M=np.array(L[k]['M'],float); v=M-E; s=float(np.hypot(*v)); d=v/s
    u=np.array([-d[1],d[0]]);  u = u if u[0]<0 else -u   # toward the ear: picture-left
    out={}
    for name,c,f in (('cheek',E+0.60*v+0.30*s*u,0.30),('brow',E-0.75*v,0.25)):
        side0=int(round(f*s)); n=SH.get(k,{}).get(name,0)
        side=side0-int(round(n*side0/5.0)) if n else side0
        x0=int(round(c[0]-side/2.0)); y0=int(round(c[1]-side/2.0))
        out[name]=dict(centre=[round(float(c[0]),1),round(float(c[1]),1)],side0=side0,shrinks=n,side=side,box=[x0,y0,x0+side,y0+side])
    return s,out
res={}
for k in P:
    s,b=boxes(k); res[k]=dict(s=round(s,2),patches=b)
    if sys.argv[1]=='draw':
        im=Image.open(P[k]).convert('RGB'); E=L[k]['E']; M=L[k]['M']; m=int(1.6*s); z=max(4,int(900/(2*m)))
        cx,cy=(E[0]+M[0])//2,(E[1]+M[1])//2; x0,y0=cx-m,cy-m
        c=im.crop((x0,y0,x0+2*m,y0+2*m)).resize((2*m*z,2*m*z),Image.NEAREST); dr=ImageDraw.Draw(c)
        for name in b:
            a=b[name]['box']; dr.rectangle(((a[0]-x0)*z,(a[1]-y0)*z,(a[2]-x0)*z-1,(a[3]-y0)*z-1),outline=(0,255,0))
        for q in (E,M):
            X,Y=(q[0]-x0)*z+z//2,(q[1]-y0)*z+z//2; dr.line((X-6,Y,X+6,Y),fill=(255,255,0)); dr.line((X,Y-6,X,Y+6),fill=(255,255,0))
        c.save(('/tmp/v1copy/' if k=='v1' else '/dev/shm/s16/c-%s/'%k)+'patch.over.png')
    else:
        a=np.asarray(Image.open(P[k]).convert('RGB')).astype(float); px=[]
        for name in b:
            x0,y0,x1,y1=b[name]['box']; t=a[y0:y1,x0:x1].reshape(-1,3); px.append(t)
            mu=t.mean(0); b[name].update(n=len(t),mean=[round(float(x),1) for x in mu],RG=round(float(mu[0]/mu[1]),3),RB=round(float(mu[0]/mu[2]),3),sd=[round(float(x),1) for x in t.std(0)])
        t=np.concatenate(px); mu=t.mean(0); res[k]['both']=dict(n=len(t),mean=[round(float(x),1) for x in mu],RG=round(float(mu[0]/mu[1]),3),RB=round(float(mu[0]/mu[2]),3))
print(json.dumps(res))
