# usage: eye8.py <pair png> <half 0|1> <eye 0|1> <out> [gamma] : one eye at 8x with a ruler in pack pixels (within the half)
import sys
from PIL import Image, ImageDraw
im=Image.open(sys.argv[1]).convert('RGB'); W=im.width-600   # the right half starts after the left half and the gap
h=int(sys.argv[2]); e=int(sys.argv[3]); g=float(sys.argv[5]) if len(sys.argv)>5 else 1.0
cx=208 if e==0 else 392
x0,x1,y0,y1=cx-60,cx+60,205,295
c=im.crop((x0+h*W,y0,x1+h*W,y1))
if g!=1.0:
    c=c.point(lambda v:int(255*(v/255)**g))
z=8
c=c.resize((c.width*z,c.height*z),Image.LANCZOS)
o=Image.new('RGB',(c.width+40,c.height+24),(255,255,255)); o.paste(c,(40,24)); d=ImageDraw.Draw(o)
for x in range(x0,x1+1):
    X=40+(x-x0)*z
    if x%10==0: d.line([X,10,X,24],fill=(0,0,0)); d.text((X+2,0),str(x),fill=(0,0,0)); d.line([X,24,X,o.height],fill=(255,255,0) if x%50 else (255,0,0))
    elif x%2==0: d.line([X,18,X,24],fill=(0,0,0))
for y in range(y0,y1+1):
    Y=24+(y-y0)*z
    if y%10==0: d.line([26,Y,40,Y],fill=(0,0,0)); d.text((0,Y-5),str(y),fill=(0,0,0)); d.line([40,Y,o.width,Y],fill=(255,255,0))
    elif y%2==0: d.line([34,Y,40,Y],fill=(0,0,0))
o.save(sys.argv[4])
