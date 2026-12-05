import sys
from PIL import Image
H='/tmp/tripo/hair/b1131/'
t,v,x0,y0,x1,y1=sys.argv[1],sys.argv[2],*[int(a) for a in sys.argv[3:7]]
im=Image.open(H+'donnie.%s.%s.pair.jpg'%(t,v)); w=(im.size[0]-18)//2
a=im.crop((x0,y0,x1,y1)); b=im.crop((w+18+x0,y0,w+18+x1,y1)); s=Image.new('RGB',(2*a.size[0]+12,a.size[1]),(255,255,255)); s.paste(a,(0,0)); s.paste(b,(a.size[0]+12,0)); s.save(H+'zoom.%s.%s.%s.jpg'%(t,v,sys.argv[7]),quality=93); print(s.size)
