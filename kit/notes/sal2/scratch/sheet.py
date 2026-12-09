# SCRATCH B3975: the collar's sheet by lot. Rows: film close, rough close, film from the seat, rough from the seat.
# Left cell a /tmp copy of V1; cells 1..3 by lot of A (as it stands), B (the front painted as the waistcoat),
# C (the waistcoat's opening 30 mm wider a side, the front left pale). The key goes to the lead alone.
import json, os, secrets, sys
from PIL import Image, ImageDraw, ImageFont
D='/tmp/k/thirteen/ctrial'; S=D+'/sh'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
v1=Image.open('/tmp/k/thirteen/copy/v1.png').convert('RGB')
def cell(kind,tier,cam):
    p={'A':f'{S}/{cam}.paint/{tier}.before.png','B':f'{S}/{cam}.paint/{tier}.after.png','C':f'{S}/{cam}.cut/{tier}.cut.png'}[kind]
    im=Image.open(p).convert('RGB')
    if cam=='close': return im.crop((120,170,330,320)).resize((840,600),Image.LANCZOS)
    return im.crop((440,360,860,600))
def copy(cam):
    if cam=='close': return v1.crop((1180,570,1600,870)).resize((840,600),Image.LANCZOS)
    return v1.crop((845,440,1895,1040)).resize((420,240),Image.LANCZOS)
ROWS=[('film','close'),('rough','close'),('film','seat'),('rough','seat')]
keyp=D+'/sheet_key.json'
if os.path.exists(keyp): key=json.load(open(keyp))
else:
    rng=secrets.SystemRandom(); key=[]
    for _ in ROWS:
        k=['A','B','C']; rng.shuffle(k); key.append(k)
    json.dump(key,open(keyp,'w'))
PAD,LAB,TOP=8,28,34
hs=[600,600,240,240]; W=PAD+4*(840+PAD); Ht=TOP+sum(h+LAB+PAD for h in hs)
Sh=Image.new('RGB',(W,Ht),(255,255,255)); d=ImageDraw.Draw(Sh)
d.text((PAD,8),"Sheet sal_collar_b3975: Sal's collar. Left: a copy of the approved picture. Cells 1 to 3 of each row: three kinds, their order drawn by lot for each row.",fill=(0,0,0),font=font)
y=TOP
for r,((tier,cam),h) in enumerate(zip(ROWS,hs)):
    w=840 if cam=='close' else 420
    names=['the copy' + (', its collar, 2 x' if cam=='close' else ', scaled to about the cells\' collar width')]+[f'row {r+1}, cell {i+1}' + (', close camera, 4 x' if cam=='close' else ', from the seat, at its own size') for i in range(3)]
    ims=[copy(cam)]+[cell(k,tier,cam) for k in key[r]]
    for i,(im,nm) in enumerate(zip(ims,names)):
        x=PAD+i*(w+PAD); d.text((x,y+5),nm,fill=(0,0,0),font=font); Sh.paste(im,(x,y+LAB))
    y+=h+LAB+PAD
Sh.save(D+'/sheet_sal_collar_b3975.png'); print(Sh.size, key)
