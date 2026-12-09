# zoom with a mm grid, for my eyes only: python3 fz.py <pair picture> <out> x0 x1 z0 z1 [zoom]
import sys
from PIL import Image, ImageDraw
im=Image.open(sys.argv[1]).convert('RGB'); out=sys.argv[2]; x0,x1,z0,z1=[float(v) for v in sys.argv[3:7]]; zoom=float(sys.argv[7]) if len(sys.argv)>7 else 2
mpp=0.6086956521739131; cw=620; n=(im.width+16)//(cw+16); cx=310; er=386.07-50
cells=[]
for i in range(n):
    ox=i*(cw+16)
    box=(ox+cx+x0/mpp, er-z1/mpp, ox+cx+x1/mpp, er-z0/mpp)
    c=im.crop(tuple(round(v) for v in box)); c=c.resize((round(c.width*zoom),round(c.height*zoom)),Image.LANCZOS)
    d=ImageDraw.Draw(c)
    import math
    g=10
    for xm in range(int(math.ceil(x0/g))*g,int(x1)+1,g):
        px=(xm-x0)/mpp*zoom; d.line([(px,0),(px,c.height)],fill=(0,255,255) if xm==0 else (0,120,160),width=1); d.text((px+2,2),str(xm),fill=(255,255,0))
    for zm in range(int(math.ceil(z0/g))*g,int(z1)+1,g):
        py=(z1-zm)/mpp*zoom; d.line([(0,py),(c.width,py)],fill=(0,120,160),width=1); d.text((2,py+2),str(zm),fill=(255,255,0))
    cells.append(c)
can=Image.new('RGB',(sum(c.width for c in cells)+8*(n-1),cells[0].height),(0,0,0))
x=0
for c in cells: can.paste(c,(x,0)); x+=c.width+8
can.save(out); print(can.size)
