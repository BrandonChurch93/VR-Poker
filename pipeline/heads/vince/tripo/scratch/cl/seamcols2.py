# scratch: per column of the upper row, the seam's px (Lum under 40 in the band) and which paint colour they wear
import sys, numpy as np
from PIL import Image
work, tier = sys.argv[1:3]; c=[400,330,880,690]
P=np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png"%(work,tier)).convert("RGB")).astype(int)[c[1]:c[3],c[0]:c[2]]; r,g,b=P[...,0],P[...,1],P[...,2]
A=np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png"%(work,tier)).convert("RGB")).astype(float)[c[1]:c[3],c[0]:c[2]]; L=A[...,0]*0.2126+A[...,1]*0.7152+A[...,2]*0.0722
tint=(b-r>16)&(b-g>8); mag=(r>150)&(b>150)&(g<110)&~tint; red=(r-g>110)&(r-b>110)&~mag; green=(g-r>40)&(g-b>60); yel=(r>180)&(g>170)&(b<140); white=(r>225)&(g>205)&(b>205)&(abs(g-b)<12)
skin=(abs(r-208)<=6)&(abs(g-191)<=6)&(abs(b-191)<=6)&~(tint|mag|red|green|yel|white)
cyan=(g-r>40)&(b-r>40)&~tint; orange=(r>200)&(g>100)&(g<180)&(b<90)
cols=np.nonzero(red.any(0))[0]; W=cols.max()-cols.min()+1; H=max(int(round(0.06*W)),3)
names=['skin before the line','skin behind the lips (blue)','gums','upper teeth','hollow (white)','cyan','orange','other']
tot={n:0 for n in names}; per=[]; bycol={}
for x in cols:
    t=np.nonzero(red[:,x])[0].min(); ys=np.arange(max(t-H,0),t); d=L[ys,x]<40
    cls=np.where(skin[ys,x],0,np.where(tint[ys,x],1,np.where(mag[ys,x],2,np.where(red[ys,x],3,np.where(white[ys,x],4,np.where(cyan[ys,x],5,np.where(orange[ys,x],6,7)))))))
    for k in range(8): tot[names[k]]+=int((d&(cls==k)).sum())
    bycol[int(x)+c[0]]=[int((d&(cls==k)).sum()) for k in range(8)]
    per.append((int(x)+c[0], int(d.sum()), int(t)+c[1]))
print(tier,'columns',len(cols),'x',cols.min()+c[0],'to',cols.max()+c[0],'band tall',H,'seam px by paint',tot)
q=np.array(per); n=6; e=np.linspace(q[:,0].min(), q[:,0].max()+1, n+1)
for i in range(n):
    m=(q[:,0]>=e[i])&(q[:,0]<e[i+1]); print('  x %d to %d: columns %d, with a seam %d, seam px %d, greatest %d'%(e[i],e[i+1]-1,m.sum(),(q[m,1]>0).sum(),q[m,1].sum(),q[m,1].max()))

    print('      by paint:',{names[k]:sum(bycol[x][k] for x in q[m,0]) for k in range(8) if sum(bycol[x][k] for x in q[m,0])})
