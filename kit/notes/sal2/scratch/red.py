import sys, numpy as np
from PIL import Image
L=lambda f:np.asarray(Image.open(f).convert('L'))>128
tier,base=sys.argv[1],sys.argv[2]
hv=L(f'{base}/{tier}.head.png')
out=[]
for d in sys.argv[3:]:
    im=np.asarray(Image.open(f'{d}/{tier}.still.png').convert('RGB')).copy()
    w=L(f'{d}/{tier}.wing.png'); r=w&hv
    out.append(Image.fromarray(im).crop((180,380,530,650)).resize((525,405),Image.LANCZOS))
    im[r]=(255,0,0)
    out.append(Image.fromarray(im).crop((180,380,530,650)).resize((525,405),Image.LANCZOS))
W=Image.new('RGB',(529*len(out),405),(40,40,40))
for i,im in enumerate(out): W.paste(im,(i*529,0))
W.save('red_look.jpg',quality=85)
