import sys
from PIL import Image
im=Image.open('/tmp/vh/ovf.png')  # 1575x600: render | sheet
def c(x0,y0,x1,y1,w,h):
    a=im.crop((x0,y0,x1,y1)).resize((w,h),Image.LANCZOS); b=im.crop((x0+525,y0,x1+525,y1)).resize((w,h),Image.LANCZOS)
    return a,b
a,b=c(115,170,405,330,1160,640)
o=Image.new('RGB',(1160,1280)); o.paste(a,(0,0)); o.paste(b,(0,640)); o.save('/tmp/vh/z_eyes.png')
a,b=c(115,270,405,510,870,720)
o=Image.new('RGB',(1740,720)); o.paste(a,(0,0)); o.paste(b,(870,0)); o.save('/tmp/vh/z_low.png')
