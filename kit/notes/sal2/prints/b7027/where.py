# B7027 (1): where the px over 8 lie at ages -1 and +4, the third against the tree at rest, close cut. From stills already drawn.
import os
from PIL import Image, ImageChops, ImageDraw, ImageFont
D='/dev/shm/b7015'; CLOSE=(480,340,800,660); BOX=tuple(int(x) for x in os.environ.get('BOX','590,440,700,560').split(','))
font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",13)
W=Image.new('RGB',(2*320+6,2*(320+22)),(24,24,24)); d=ImageDraw.Draw(W); out=[]
out.append(f"B7027 (1): px over 8 of 255 (grey difference), the third ff957454 against the tree at rest ff16c96a, night 26, rough; close cut {CLOSE}; the box on collar, tie and vest {BOX} (of the still)")
for r,a in enumerate((-1,4)):
    A=Image.open(f"{D}/T/S.rough.n26.age{a}.png").convert('RGB'); B=Image.open(f"{D}/R/S.rough.n26.age{a}.png").convert('RGB')
    g=ImageChops.difference(A,B).convert('L'); m=g.point(lambda v: 255 if v>8 else 0)
    c=m.crop(CLOSE); tot=sum(1 for v in c.getdata() if v)
    bx=sum(1 for v in m.crop(BOX).getdata() if v)
    out.append(f"age {a:+d}: in the close cut {tot}; in the collar's box {bx}; grid 4 x 4 of 80 px squares, rows top to bottom, columns left to right:")
    for j in range(4):
        out.append("   "+"  ".join("%5d"%sum(1 for v in c.crop((i*80,j*80,i*80+80,j*80+80)).getdata() if v) for i in range(4)))
    y=r*(320+22); d.text((4,y+3),f"age {a:+d}: tree at rest, close cut | px over 8 against the third marked",fill=(255,225,140),font=font)
    rc=B.crop(CLOSE); W.paste(rc,(0,y+22)); mk=rc.copy(); mk.paste((255,0,255),(0,0),c); dd=ImageDraw.Draw(mk)
    dd.rectangle((BOX[0]-CLOSE[0],BOX[1]-CLOSE[1],BOX[2]-CLOSE[0],BOX[3]-CLOSE[1]),outline=(0,255,255))
    for q in (80,160,240): dd.line((q,0,q,320),fill=(90,90,90)); dd.line((0,q,320,q),fill=(90,90,90))
    W.paste(mk,(326,y+22))
W.save('/dev/shm/b7027/p/where.b7027.png',optimize=True); open('/dev/shm/b7027/p/where.b7027.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
