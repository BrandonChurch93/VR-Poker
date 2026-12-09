# SCRATCH B4246: the collar's wing sheet by lot, cells as drawn (not scaled). Rows: film close, rough close, film from the
# seat, rough from the seat. Left cell a /tmp copy of V1 (scaled so its head is as wide as the cells'); cells 1 to 3 by lot of
# A (as it stands), U (trial 2 of sheet m305: the cut fitted to two eyes) and W (B4210 (2): the wing beside the jaw in depth,
# the bench's form p4 on rough and n12 on film). All drawn on the upper line's b5bccb39. Key to the lead alone.
import json, os, secrets
from PIL import Image, ImageDraw, ImageFont
D='/tmp/k/thirteen/wing'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
v1=Image.open('/tmp/k/thirteen/copy/v1.png').convert('RGB')
def cell(kind,tier,cam):
    d={'A':f'A_{tier}_{cam}','U':f'U_{tier}_{cam}','W':('p4' if tier=='rough' else 'n12')+f'_{tier}_{cam}'}[kind]
    im=Image.open(f'{D}/{d}/{tier}.still.png').convert('RGB')
    if cam=='close': return im.crop((130,300,570,700))
    return im.crop((480,280,800,560))
def copy(cam):
    if cam=='close': return v1.crop((1193,516,1525,818)).resize((440,400),Image.LANCZOS)
    return v1.crop((1140,402,1578,786)).resize((320,280),Image.LANCZOS)
ROWS=[('film','close'),('rough','close'),('film','seat'),('rough','seat')]
keyp=D+'/sheet4_key.json'
if os.path.exists(keyp): key=json.load(open(keyp))
else:
    rng=secrets.SystemRandom(); key=[]
    for _ in ROWS:
        k=['A','U','W']; rng.shuffle(k); key.append(k)
    json.dump(key,open(keyp,'w'))
PAD,LAB,TOP=8,28,34
hs=[400,400,280,280]; W=PAD+4*(440+PAD); Ht=TOP+sum(h+LAB+PAD for h in hs)
Sh=Image.new('RGB',(W,Ht),(255,255,255)); d=ImageDraw.Draw(Sh)
d.text((PAD,8),"Sheet sal_collar_wing_b4246 (own size): Sal's collar beside the jaw. Left: a copy of the approved picture. Cells 1, 2, 3: three kinds, order by lot for each row; cells as drawn, not scaled.",fill=(0,0,0),font=font)
y=TOP
for r,((tier,cam),h) in enumerate(zip(ROWS,hs)):
    w=440 if cam=='close' else 320
    names=["the copy, its head as wide as the cells'" if cam=='close' else 'the copy']+[f'row {r+1}, cell {i+1}' + (', close' if cam=='close' else ', from the seat') for i in range(3)]
    ims=[copy(cam)]+[cell(k,tier,cam) for k in key[r]]
    for i,(im,nm) in enumerate(zip(ims,names)):
        x=PAD+i*(w+PAD); d.text((x,y+5),nm,fill=(0,0,0),font=font); Sh.paste(im,(x,y+LAB))
    y+=h+LAB+PAD
Sh.save(D+'/sheet_sal_collar_wing_b4246.png'); print(Sh.size, os.path.getsize(D+'/sheet_sal_collar_wing_b4246.png'))
