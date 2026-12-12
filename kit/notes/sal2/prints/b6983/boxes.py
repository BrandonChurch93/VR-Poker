# B6983 (1): one strip a night of the whole still's difference box (px over 8 of 255 marked), the two trials beside it; and the px outside the sheet's cell by part.
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFont
CELL=(500,200,820,520); TH=8; M=12; D='/dev/shm/b6983/p'
SRC={21:('/dev/shm/b6960/T','/dev/shm/b6960/H',[12,16,20,24,28,32,36,40,44]),14:('/dev/shm/b6943/T','/dev/shm/b6943/H',[48,52,56,60,64,68,84,88,92])}
font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",14); out=[]
out.append("B6983 (1): px whose grey difference between the third trial ff957454 and the hair trial 443fbe65 is over 8 of 255, OUTSIDE the sheet's cell (x 500..820, y 200..520), by part. Rough tier, stills 1280 x 960.")
out.append("right = x over 819 (any y); below = y over 519 and x 500..819; above = y under 200 and x 500..819; left = x under 500 (any y). Boxes x0, y0, x1, y1 of the still, both ends counted.")
for n in (21,14):
    T,H,ages=SRC[n]; g={}; t={}; h={}
    for a in ages:
        t[a]=Image.open(f"{T}/S.rough.n{n}.age{a}.png").convert('RGB'); h[a]=Image.open(f"{H}/S.rough.n{n}.age{a}.png").convert('RGB')
        g[a]=np.asarray(ImageChops.difference(t[a],h[a]).convert('L'))>TH
    u=np.any(np.stack(list(g.values())),axis=0); ys,xs=np.where(u)
    B=(max(0,int(xs.min())-M),max(0,int(ys.min())-M),min(1280,int(xs.max())+1+M),min(960,int(ys.max())+1+M)); cw,ch=B[2]-B[0],B[3]-B[1]; band=24; gap=6
    im=Image.new('RGB',(9*cw+8*gap,30+3*(ch+band)),(24,24,24)); d=ImageDraw.Draw(im)
    d.text((6,6),f"B6983 (1): night {n}, rough, the seat's eye. The cut is the box of all px over 8 on the nine whole stills + {M} px: x {B[0]}..{B[2]}, y {B[1]}..{B[3]}, pixel for pixel. Row 3: px over 8 of 255 in red on the third's still in dim grey; the yellow line is the sheet's cell x 500..820, y 200..520.",fill=(230,230,230),font=font)
    out.append(""); out.append(f"NIGHT {n}: the strip's cut x {B[0]}..{B[2]}, y {B[1]}..{B[3]} ({cw} x {ch})")
    out.append("| age | over 8 in the whole still | outside the cell | right | box right | below | box below | above | box above | left |"); out.append("|---|---|---|---|---|---|---|---|---|---|")
    for i,a in enumerate(ages):
        x=i*(cw+gap); m=g[a]
        for r,(lab,src) in enumerate((("third trial ff957454",t[a]),("hair trial 443fbe65",h[a]))):
            y=30+r*(ch+band); d.text((x+4,y+4),f"{lab}  age {a:+d}",fill=(255,225,140),font=font); im.paste(src.crop(B),(x,y+band))
        y=30+2*(ch+band); d.text((x+4,y+4),f"px over 8 marked  age {a:+d}",fill=(255,225,140),font=font)
        gr=(np.asarray(t[a].convert('L')).astype(float)*0.45+20).astype(np.uint8); rgb=np.stack([gr,gr,gr],axis=-1); rgb[m]=(255,40,40)
        c=Image.fromarray(rgb).crop(B); dc=ImageDraw.Draw(c); dc.rectangle((CELL[0]-B[0],CELL[1]-B[1],CELL[2]-1-B[0],CELL[3]-1-B[1]),outline=(255,230,0)); im.paste(c,(x,y+band))
        def part(mask):
            yy,xx=np.where(mask); return int(mask.sum()),(None if len(xx)==0 else (int(xx.min()),int(yy.min()),int(xx.max()),int(yy.max())))
        X=np.arange(1280)[None,:]; Y=np.arange(960)[:,None]; inx=(X>=CELL[0])&(X<CELL[2])
        R=part(m&(X>=CELL[2])); Bl=part(m&inx&(Y>=CELL[3])); A=part(m&inx&(Y<CELL[1])); L=part(m&(X<CELL[0])); inside=int((m&inx&(Y>=CELL[1])&(Y<CELL[3])).sum())
        out.append(f"| {a:+d} | {int(m.sum())} | {int(m.sum())-inside} | {R[0]} | {R[1]} | {Bl[0]} | {Bl[1]} | {A[0]} | {A[1]} | {L[0]} |")
    f=f"{D}/strip.b6983.n{n}.difference-box.third.hair.marks.png"; im.save(f,optimize=True); out.append(f"image: {f.split('/')[-1]} {im.size}")
open(D+'/outside.b6983.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
