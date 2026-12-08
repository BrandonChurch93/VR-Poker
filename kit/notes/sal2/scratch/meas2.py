# SCRATCH B4039 (1): four places of the collar beside the jaw, ours (masks of draw10.mjs) and the approved picture's copy.
# Frame: the head's width Wd (its widest row, ears in), the head's middle xc, and yc = the skin's lowest px within 0.15 Wd
# of the middle (the neck over the tie's knot). A place = (x - xc, y - yc) / Wd.
#   top  = the wing's upper outer corner: the pale px of the side's largest piece that lies farthest up-and-outward (45 deg)
#   tip  = the wing's point: the outermost local maximum of the piece's lower edge (prominence 6 px, 12 px a side)
import sys, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
def places(B, xc, yc, Wd, half=0.62, up=0.55, down=0.5):
    y0=int(yc-up*Wd); y1=int(yc+down*Wd); x0=int(xc-half*Wd); x1=int(xc+half*Wd)
    M=np.zeros_like(B); M[y0:y1,x0:x1]=B[y0:y1,x0:x1]
    out={}; keep=np.zeros_like(B)
    for side,sl,sgn in (('R',slice(x0,int(xc)),-1),('L',slice(int(xc),x1),1)):
        m=np.zeros_like(M); m[:,sl]=M[:,sl]
        lab,n=ndimage.label(m,structure=np.ones((3,3)))
        if n==0: out[side]=None; continue
        sizes=ndimage.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(sizes))); keep|=m
        ys,xs=np.where(m)
        i=int(np.argmax(sgn*(xs-xc)-(ys-yc))); top=(int(xs[i]),int(ys[i]))
        cols=sorted(np.unique(xs)); v=np.array([int(ys[xs==x].max()) for x in cols]); tips=[]
        for k in range(len(v)):
            a=max(0,k-12); b=min(len(v),k+13)
            lo=v[a:k+1].min() if a>0 else -1; ro=v[k:b].min() if b<len(v) else -1   # the piece's end counts as a fall
            if v[k]==v[a:b].max() and v[k]-max(lo,ro)>=6: 
                if not tips or cols[k]-tips[-1][0]>12: tips.append((int(cols[k]),int(v[k])))
        tip=min(tips,key=lambda p:-sgn*(p[0]-xc)) if tips else None
        out[side]={'top':top,'tip':tip,'tips':tips,'px':int(m.sum()),'pieces':int(n)}
    return out,keep
def rel(p,xc,yc,Wd): return ((p[0]-xc)/Wd,(p[1]-yc)/Wd)
def edge(B): return B & ~(np.roll(B,1,0)&np.roll(B,-1,0)&np.roll(B,1,1)&np.roll(B,-1,1))
def ours(d,tier):
    H=np.asarray(Image.open(f'{d}/{tier}.head.png').convert('L'))>127
    S=np.asarray(Image.open(f'{d}/{tier}.shirt.png').convert('L'))>127
    rows=np.where(H.any(axis=1))[0]
    Wd,yw=max((np.where(H[y])[0].max()-np.where(H[y])[0].min()+1, y) for y in rows)
    xl=np.where(H[yw])[0].min(); xr=np.where(H[yw])[0].max(); xc=(xl+xr)/2
    mid=H[:, int(xc-0.15*Wd):int(xc+0.15*Wd)]; yc=int(np.where(mid.any(axis=1))[0].max())
    o,keep=places(S,xc,yc,Wd)
    a=np.asarray(Image.open(f'{d}/{tier}.still.png').convert('RGB')).copy(); a[edge(keep)]=(0,255,0); a[edge(H)]=(255,255,0)
    im=Image.fromarray(a); dr=ImageDraw.Draw(im); dr.line([(xl,yw),(xr,yw)],fill=(255,255,0)); dr.ellipse([xc-4,yc-4,xc+4,yc+4],outline=(255,0,0),width=2)
    for s in 'RL':
        for p in (o[s]['top'],o[s]['tip']):
            if p: dr.ellipse([p[0]-5,p[1]-5,p[0]+5,p[1]+5],outline=(0,255,255),width=2)
    im.save(f'{d}/{tier}.marks.png')
    return {'Wd':int(Wd),'xc':float(xc),'yc':yc,'yw':int(yw),**o}
def v1(path='/tmp/k/thirteen/copy/v1.png', head=None, save='v1.marks.png'):
    im=Image.open(path).convert('RGB'); a=np.asarray(im).astype(int); R,G,B=a[...,0],a[...,1],a[...,2]
    # the head's skin: red-brown paint (G under 0.66 R, R over B by 45), the piece that holds (1360, 480); ears in
    K=(R>110)&(G<0.66*R)&(R-B>45); K[:380]=False; K[660:]=False; K[:, :1180]=False; K[:,1560:]=False
    K=ndimage.binary_opening(K,iterations=1)
    lab,n=ndimage.label(K); K=lab==lab[540,1330]
    rows=np.where(K.any(axis=1))[0]
    wd,ywv=max((np.where(K[y])[0].max()-np.where(K[y])[0].min()+1, y) for y in rows)
    head=(int(np.where(K[ywv])[0].min()),int(np.where(K[ywv])[0].max())); print('V1 head by paint: widest row',ywv,head,wd)
    Image.fromarray((K*255).astype('uint8')).crop((1150,380,1570,860)).save('v1.headmask.png')
    S=(R>170)&(G>0.62*R)&(B>0.48*R)&(B<G+10)
    S=ndimage.binary_opening(S,iterations=1)
    xl,xr=head; Wd=xr-xl+1; xc=(xl+xr)/2
    # yc: the skin's lowest px near the middle = the first row over the tie's knot: the tie is purple (B > G, R < 190)
    tie=(B>G+8)&(R>70)
    yc=None
    for y in range(660,760):
        seg=tie[y,int(xc-0.15*Wd):int(xc+0.15*Wd)]
        if seg.mean()>0.5: yc=y-1; break
    o,keep=places(S,xc,yc,Wd)
    b=np.asarray(im).copy(); b[edge(keep)]=(0,255,0)
    im2=Image.fromarray(b); dr=ImageDraw.Draw(im2); dr.line([(xl,ywv),(xr,ywv)],fill=(255,255,0)); dr.ellipse([xc-4,yc-4,xc+4,yc+4],outline=(255,0,0),width=2)
    for s in 'RL':
        for p in (o[s]['top'],o[s]['tip']):
            if p: dr.ellipse([p[0]-5,p[1]-5,p[0]+5,p[1]+5],outline=(0,255,255),width=2)
    im2.crop((1150,380,1570,860)).save(save)
    return {'Wd':int(Wd),'xc':float(xc),'yc':yc,**o}
if __name__=='__main__':
    V=v1(); print('V1',json.dumps(V))
    res={'V1':V}
    for d in sys.argv[1:]:
        for t in ('film','rough'):
            import os
            if not os.path.exists(f'{d}/{t}.head.png'): continue
            res[f'{d}.{t}']=ours(d,t); print(d,t,json.dumps(res[f'{d}.{t}']))
    print()
    names=[('R','top','his right wing, upper outer corner'),('R','tip','his right wing, point'),('L','top','his left wing, upper outer corner'),('L','tip','his left wing, point')]
    for k,o in res.items():
        if k=='V1': continue
        print(f'{k}: head {o["Wd"]} px wide (copy of V1: {V["Wd"]} px)')
        for s,w,nm in names:
            a=rel(o[s][w],o['xc'],o['yc'],o['Wd']); b=rel(V[s][w],V['xc'],V['yc'],V['Wd'])
            dx=a[0]-b[0]; dy=a[1]-b[1]; dist=(dx*dx+dy*dy)**0.5
            print(f'   {nm}: ours ({a[0]:+.3f}, {a[1]:+.3f})  copy ({b[0]:+.3f}, {b[1]:+.3f})  apart {dist:.3f} head widths = {dist*o["Wd"]:.0f} px of ours (dx {dx:+.3f}, dy {dy:+.3f})')
