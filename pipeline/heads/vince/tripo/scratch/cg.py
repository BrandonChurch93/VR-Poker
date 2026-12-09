# cg.py <head A.png> <out prefix>: outer corners of both eyes, F2 | head, 6x, 5 mm grid (labels: mm over the eye line, sculpt z = label + 4)
import sys
from PIL import Image, ImageDraw
mm=0.612; ox,oz=600-0.2/mm, 448-38.666/mm; k=6
def crop(im,x0,x1,z0,z1):
    box=(int(ox+x0/mm), int(oz-z1/mm), int(ox+x1/mm), int(oz-z0/mm))
    c=im.crop(box); c=c.resize((c.width*k,c.height*k),Image.LANCZOS); d=ImageDraw.Draw(c)
    s=k/mm
    x=int(x0//5*5)
    while x<=x1:
        px=(x-x0)*s; d.line([(px,0),(px,c.height)],fill=(0,160,255) if x%10==0 else (150,150,150),width=1); d.text((px+2,2),str(x),fill=(0,0,0)); x+=5
    z=int(z0//5*5)
    while z<=z1:
        py=(z1-z)*s; d.line([(0,py),(c.width,py)],fill=(0,160,255) if z%10==0 else (150,150,150),width=1); d.text((2,py+2),str(z),fill=(0,0,0)); z+=5
    return c
f=Image.open('/tmp/vh/pack/A.png').convert('RGB').crop((0,0,1200,896)); h=Image.open(sys.argv[1]).convert('RGB')
for nm,(x0,x1) in (('R',(-112,-68)),('L',(68,112))):
    a=crop(f,x0,x1,-38,28); b=crop(h,x0,x1,-38,28)
    c=Image.new('RGB',(a.width*2+6,a.height),(255,255,255)); c.paste(a,(0,0)); c.paste(b,(a.width+6,0)); c.save(f'{sys.argv[2]}_{nm}.png'); print(c.size)
