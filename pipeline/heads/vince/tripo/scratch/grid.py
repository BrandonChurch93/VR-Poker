# grid.py <in 1200x896 Z-frame picture> <out prefix>: 10 mm grid in builder's mm (x his left, z over the eye line) on a Z-frame picture; halves saved
import sys
from PIL import Image, ImageDraw
im=Image.open(sys.argv[1]).convert('RGB'); d=ImageDraw.Draw(im)
s=0.153
for xm in range(-90,91,10):
    px=600+(xm-0.2)/s; d.line([(px,0),(px,896)],fill=(0,160,255) if xm%50 else (255,0,0),width=1); d.text((px+2,2),str(xm),fill=(0,0,0))
for zm in range(-50,71,10):
    py=448-(zm-12)/s; d.line([(0,py),(1200,py)],fill=(0,160,255) if zm%50 else (255,0,0),width=1); d.text((2,py+1),str(zm),fill=(0,0,0)); d.text((602,py+1),str(zm),fill=(0,0,0))
im.crop((0,0,600,896)).save(sys.argv[2]+'_R.png'); im.crop((600,0,1200,896)).save(sys.argv[2]+'_L.png')
