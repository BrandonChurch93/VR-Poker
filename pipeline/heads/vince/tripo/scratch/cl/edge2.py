# scratch: the lip's lower edge read from above: in each column of the upper row, going down from 2 band heights over the teeth's top, the last px that is upper lip before the first px that is not
import sys, json, numpy as np
sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'); sys.dont_write_bytecode=True
import upper_lip_row as U
from PIL import Image
K=U.K
def edges(row, lip, L, lit):
    cols=np.nonzero(row.any(0))[0]; width=int(cols.max()-cols.min()+1); H=max(int(round(K["bandShareOfTheRowsWidth"]*width)),3)
    tops={int(x):int(np.nonzero(row[:,x])[0].min()) for x in cols}
    far=[L[y,x] for x,t in tops.items() for y in range(max(t-4*H,0),max(t-2*H,0)) if lip[y,x]]; level=K["litShare"]*float(np.median(far))
    ok=lip&(L>=level) if lit else lip
    out=[]
    for x,t in sorted(tops.items()):
        y=max(t-2*H,0)
        while y<=t+H and not ok[y,x]: y+=1          # into the lip
        while y+1<L.shape[0] and ok[y+1,x]: y+=1
        out.append((x,t,y))
    return out,H
def read(E,H):
    xs=np.array([e[0] for e in E]); ys=np.array([e[2] for e in E],float); n=len(xs)
    st=[(int(xs[i]),int(ys[i]-ys[i-1])) for i in range(1,n) if xs[i]-xs[i-1]==1 and abs(ys[i]-ys[i-1])>=2]
    u=(xs-xs.mean())/xs.std(); co=np.polyfit(u,ys,3); dev=ys-np.polyval(co,u)
    return {'columns':n,'steps':len(st),'a100':round(100*len(st)/n,2),'where':st[:30],'offOneCurveGreatestPx':round(float(np.abs(dev).max()),1),'columnsOff2pxOrMore':int((np.abs(dev)>=2).sum())}
A=np.asarray(Image.open('/tmp/vh/F2_laugh.png').convert('RGB')).astype(float); x0,y0,x1,y1=K["copyUpperRowBox"]; r,b=A[...,0],A[...,2]
teeth=(r-b<K["teethRedLessBlueUnder"])&(A.min(-1)>K["teethLeastOver"]); row=np.zeros(teeth.shape,bool); row[y0:y1,x0:x1]=teeth[y0:y1,x0:x1]
E,H=edges(row,~teeth,U.lum(A),True); print('copy',read(E,H)); print(' '.join(str(e[2]) for e in E))
W='/home/user/workspace/VR-Poker/out/work/vince_tripo/'
for nm,work in (('c','31cc6566/lit_m3'),('n','da2c1610/lit_n'),('p','da2c1610/lit_p')):
    for tier in ('film','rough'):
        c=K["cut"]; P=np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png"%(W+work,tier)).convert("RGB")).astype(int)[c[1]:c[3],c[0]:c[2]]; r,g,b=P[...,0],P[...,1],P[...,2]
        Li=np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png"%(W+work,tier)).convert("RGB")).astype(float)[c[1]:c[3],c[0]:c[2]]
        tint=(b-r>16)&(b-g>8); mag=(r>150)&(b>150)&(g<110)&~tint; red=(r-g>110)&(r-b>110)&~mag; green=(g-r>40)&(g-b>60); yel=(r>180)&(g>170)&(b<140); white=(r>225)&(g>205)&(b>205)&(abs(g-b)<12)
        skin=(abs(r-208)<=6)&(abs(g-191)<=6)&(abs(b-191)<=6)&~(tint|mag|red|green|yel|white)
        for lit in (False,True):
            E,H=edges(red,skin,U.lum(Li),lit); print(nm,tier,'lit' if lit else 'paint',read(E,H))
