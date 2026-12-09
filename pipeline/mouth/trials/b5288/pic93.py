# pic93.py: the picture for the report: ad91a0d7, VT93r, the placed rough file, both poses, 4 times, W1's numbers under each read from w2.out
import re, numpy as np
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
T={}
for l in open('/dev/shm/mi/vt93/w2.out'):
    m=re.match(r"the (laugh's peak|widest speech) \| (made|placed|was): the opening (\d+) px; under 35: \d+ \(([\d.]+)\); under 70: \d+ \(([\d.]+)\); middle luma ([\d.]+)",l)
    if m: T[('laugh' if 'laugh' in m.group(1) else 'wide',m.group(2))]=f"{m.group(3)} px; {m.group(4)}; {m.group(5)}; {m.group(6)}"
cw,ch,z=92,64,4; W=40+3*(cw*z+12); H=58+2*(ch*z+64); im=Image.new('RGB',(W,H),(250,250,250)); d=ImageDraw.Draw(im)
d.text((12,8),"B5328: trial VT93r (rough alone, top 2.05), fresh lit stills of one run from seat1, px x 588..679, y 344..407, 4 times",font=FB,fill=(0,0,0))
d.text((12,28),"Under each: the opening's px (read A3g, one-sided); share under luma 35; share under 70; middle luma.",font=F,fill=(0,0,0))
sha=open('/dev/shm/mi/vt93/made.sha').read().strip()[:8]
for r,(k,f) in enumerate((('laugh','laugh'),('wide','aaWidest'))):
    y=54+r*(ch*z+64)
    for c,(s,lab) in enumerate((('was',"ad91a0d7 (VT90L's rough), drawn again"),('made',f'VT93r ({sha}), hollowShade top 2.05'),('placed','the placed rough file (cf2fda54)'))):
        A=Image.open(f'/dev/shm/mi/lit/vt93_{s}/vince_rough_cam_{f}.png').convert('RGB'); x=20+c*(cw*z+12)
        im.paste(A.crop((588,344,588+cw,344+ch)).resize((cw*z,ch*z),Image.NEAREST),(x,y+18)); d.text((x,y),lab,font=FB,fill=(0,0,0))
        d.text((x,y+20+ch*z),("the laugh's peak: " if k=='laugh' else "the widest speech: ")+T[(k,s)],font=F,fill=(0,0,0))
im.save('/dev/shm/mi/vt93/b5328_vt93r.png'); print(im.size, len(T))
