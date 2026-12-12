# SCRATCH B4039 (1): the collar's outline beside the jaw, ours, from the masks of draw10.mjs (768x768)
import sys, json
import numpy as np
from PIL import Image, ImageDraw
def ours(d, tier, show=None):
    H=np.asarray(Image.open(f'{d}/{tier}.head.png').convert('L'))>127
    S=np.asarray(Image.open(f'{d}/{tier}.shirt.png').convert('L'))>127
    rows=np.where(H.any(axis=1))[0]
    w=[(np.where(H[y])[0].max()-np.where(H[y])[0].min()+1, y) for y in rows]
    Wd,yw=max(w); xl=np.where(H[yw])[0].min(); xr=np.where(H[yw])[0].max(); xc=(xl+xr)/2
    # the skin's lowest px within 0.15 Wd of the head's middle (the neck over the knot)
    mid=H[:, int(xc-0.15*Wd):int(xc+0.15*Wd)]; yc=np.where(mid.any(axis=1))[0].max()
    out={'Wd':int(Wd),'yw':int(yw),'xl':int(xl),'xr':int(xr),'xc':float(xc),'yc':int(yc),'top':int(rows.min())}
    # the shirt's pale px in a box under the head: x within 0.9 Wd of the middle, y from yc-0.6Wd to yc+0.9Wd
    y0=int(yc-0.6*Wd); y1=int(yc+0.9*Wd); x0=int(xc-0.9*Wd); x1=int(xc+0.9*Wd)
    B=np.zeros_like(S); B[y0:y1,x0:x1]=S[y0:y1,x0:x1]
    for side,sl,sgn in (('R',slice(x0,int(xc)),-1),('L',slice(int(xc),x1),1)):
        m=np.zeros_like(B); m[:,sl]=B[:,sl]
        ys,xs=np.where(m)
        if len(ys)==0: out[side]=None; continue
        cols=np.unique(xs)
        low={x:int(np.where(m[:,x])[0].max()) for x in cols}; high={x:int(np.where(m[:,x])[0].min()) for x in cols}
        xo=int(xs.min()) if sgn<0 else int(xs.max())           # outermost pale px
        yo=int(np.where(m[:,xo])[0].min())
        yt=int(ys.min()); xt=int(np.median(xs[ys==yt]))         # highest pale px
        # the points: local maxima of the lower edge (prominence 6 px)
        xsr=sorted(cols); v=np.array([low[x] for x in xsr]); tips=[]
        for i in range(len(v)):
            a=max(0,i-12); b=min(len(v),i+13)
            if v[i]==v[a:b].max() and v[i]-min(v[a:i+1].min(),v[i:b].min())>=6 and (not tips or xsr[i]-tips[-1][0]>12): tips.append((int(xsr[i]),int(v[i])))
        out[side]={'outer':(xo,yo),'top':(xt,yt),'tips':tips,'px':int(m.sum())}
    if show:
        im=Image.open(f'{d}/{tier}.still.png').convert('RGB'); a=np.asarray(im).copy()
        e=B & ~(np.roll(B,1,0)&np.roll(B,-1,0)&np.roll(B,1,1)&np.roll(B,-1,1)); a[e]=(0,255,0)
        e=H & ~(np.roll(H,1,0)&np.roll(H,-1,0)&np.roll(H,1,1)&np.roll(H,-1,1)); a[e]=(255,255,0)
        im=Image.fromarray(a); dr=ImageDraw.Draw(im)
        dr.line([(xl,yw),(xr,yw)],fill=(255,255,0)); dr.ellipse([xc-3,yc-3,xc+3,yc+3],outline=(255,0,0))
        for side in 'RL':
            if out[side]:
                for p in [out[side]['outer'],out[side]['top']]+out[side]['tips']: dr.ellipse([p[0]-3,p[1]-3,p[0]+3,p[1]+3],outline=(0,255,255))
        im.save(show)
    return out
if __name__=='__main__':
    d=sys.argv[1]
    for t in ('rough','film'):
        o=ours(d,t,f'{d}/{t}.marks.png'); print(t,json.dumps(o))
