# scratch: the upper lip's lower edge over the upper row, column by column: by the paint (lowest skin-before-the-line px over the teeth's top) and by the light (first upper lip showing)
import sys, json, numpy as np
sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'); sys.dont_write_bytecode=True
import upper_lip_row as U
from PIL import Image
K=U.K
def edges(row, skin, L):
    cols=np.nonzero(row.any(0))[0]; width=int(cols.max()-cols.min()+1); H=max(int(round(K["bandShareOfTheRowsWidth"]*width)),3)
    tops={int(x):int(np.nonzero(row[:,x])[0].min()) for x in cols}
    far=[L[y,x] for x,t in tops.items() for y in range(max(t-4*H,0),max(t-2*H,0)) if skin[y,x]]; level=K["litShare"]*float(np.median(far))
    out=[]
    for x,t in sorted(tops.items()):
        up=np.arange(t-1,max(t-4*H,0)-1,-1); a=np.nonzero(skin[up,x])[0]; b=np.nonzero(skin[up,x]&(L[up,x]>=level))[0]
        out.append((x,t,int(up[a[0]]) if len(a) else None,int(up[b[0]]) if len(b) else None))
    return out
def steps(xs, ys, k=2):
    n=0; where=[]
    for i in range(1,len(xs)):
        if xs[i]-xs[i-1]==1 and ys[i] is not None and ys[i-1] is not None and abs(ys[i]-ys[i-1])>=k: n+=1; where.append((xs[i],ys[i]-ys[i-1]))
    return n, where
def show(name, E, off=(0,0)):
    xs=[e[0] for e in E]
    for lab,j in (('teeth top',1),('paint edge',2),('lit edge',3)):
        n,w=steps(xs,[e[j] for e in E]); print('  %-10s %-10s columns %d steps>=2: %d = %.2f a 100 columns; at x: %s'%(name,lab,len(xs),n,100*n/len(xs),[(x+off[0],d) for x,d in w][:40]))
A=np.asarray(Image.open('/tmp/vh/F2_laugh.png').convert('RGB')).astype(float); x0,y0,x1,y1=K["copyUpperRowBox"]; r,b=A[...,0],A[...,2]
teeth=(r-b<K["teethRedLessBlueUnder"])&(A.min(-1)>K["teethLeastOver"]); row=np.zeros(teeth.shape,bool); row[y0:y1,x0:x1]=teeth[y0:y1,x0:x1]
show('copy', edges(row,~teeth,U.lum(A)))
W='/home/user/workspace/VR-Poker/out/work/vince_tripo/'
for nm,work in (('c','31cc6566/lit_m3'),('n','da2c1610/lit_n'),('p','da2c1610/lit_p')):
    for tier in ('film','rough'):
        c=K["cut"]; P=np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png"%(W+work,tier)).convert("RGB")).astype(int)[c[1]:c[3],c[0]:c[2]]; r,g,b=P[...,0],P[...,1],P[...,2]
        Li=np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png"%(W+work,tier)).convert("RGB")).astype(float)[c[1]:c[3],c[0]:c[2]]
        tint=(b-r>16)&(b-g>8); mag=(r>150)&(b>150)&(g<110)&~tint; red=(r-g>110)&(r-b>110)&~mag; green=(g-r>40)&(g-b>60); yel=(r>180)&(g>170)&(b<140); white=(r>225)&(g>205)&(b>205)&(abs(g-b)<12)
        skin=(abs(r-208)<=6)&(abs(g-191)<=6)&(abs(b-191)<=6)&~(tint|mag|red|green|yel|white)
        show(nm+' '+tier, edges(red,skin,U.lum(Li)), (c[0],c[1]))
print()
for nm,work,tier in (('c','31cc6566/lit_m3','film'),('n','da2c1610/lit_n','film'),('p','da2c1610/lit_p','film')):
    c=K["cut"]; P=np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png"%(W+work,tier)).convert("RGB")).astype(int)[c[1]:c[3],c[0]:c[2]]; r,g,b=P[...,0],P[...,1],P[...,2]
    Li=np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png"%(W+work,tier)).convert("RGB")).astype(float)[c[1]:c[3],c[0]:c[2]]
    tint=(b-r>16)&(b-g>8); mag=(r>150)&(b>150)&(g<110)&~tint; red=(r-g>110)&(r-b>110)&~mag; green=(g-r>40)&(g-b>60); yel=(r>180)&(g>170)&(b<140); white=(r>225)&(g>205)&(b>205)&(abs(g-b)<12)
    skin=(abs(r-208)<=6)&(abs(g-191)<=6)&(abs(b-191)<=6)&~(tint|mag|red|green|yel|white)
    E=edges(red,skin,U.lum(Li)); print(nm,tier,'x from',E[0][0]+c[0]); print(' teeth top :',' '.join('%3d'%(e[1]+c[1]) for e in E[::3])); print(' paint edge:',' '.join('%3s'%(e[2]+c[1] if e[2] is not None else '-') for e in E[::3])); print(' lit edge  :',' '.join('%3s'%(e[3]+c[1] if e[3] is not None else '-') for e in E[::3]))
