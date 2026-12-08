# SCRATCH B4039 (1): the collar's form sheet by lot. Rows: film close, rough close, film from the seat, rough from the seat.
# Left cell a /tmp copy of V1 (scaled so its head is as wide as the cells'); cells 1 and 2 by lot of A (as it stands)
# and T (the form trial: the wings' upper outer corners up 71 mm and out 31 mm, the points kept) and U (B4153 (3): trial 2,
# T with the wing's triangles wholly before the face (from the close eye and the seat eye) dropped, those across its outline split
# in four 3 times and their points before the face pushed out to the outline). Sheet of three; key to the lead alone.
import json, os, secrets
from PIL import Image, ImageDraw, ImageFont
D='/tmp/k/thirteen/form'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
v1=Image.open('/tmp/k/thirteen/copy/v1.png').convert('RGB')
def cell(kind,tier,cam):
    d={('A','close','rough'):'a2',('T','close','rough'):'t2',('U','close','rough'):'c1',('A','close','film'):'fa',('T','close','film'):'ft',('U','close','film'):'fc',('A','seat','rough'):'sa2',('T','seat','rough'):'st2',('U','seat','rough'):'sc',('A','seat','film'):'fsa',('T','seat','film'):'fst',('U','seat','film'):'fsc'}[(kind,cam,tier)]
    im=Image.open(f'{D}/{d}/{tier}.still.png').convert('RGB')
    if cam=='close': return im.crop((130,300,570,700)).resize((660,600),Image.LANCZOS)
    return im.crop((480,280,800,560))
def copy(cam):
    if cam=='close': return v1.crop((1193,516,1525,818)).resize((660,600),Image.LANCZOS)
    return v1.crop((1140,402,1578,786)).resize((320,280),Image.LANCZOS)
ROWS=[('film','close'),('rough','close'),('film','seat'),('rough','seat')]
keyp=D+'/sheet3_key.json'
if os.path.exists(keyp): key=json.load(open(keyp))
else:
    rng=secrets.SystemRandom(); key=[]
    for _ in ROWS:
        k=['A','T','U']; rng.shuffle(k); key.append(k)
    json.dump(key,open(keyp,'w'))
PAD,LAB,TOP=8,28,34
hs=[600,600,280,280]; W=PAD+4*(660+PAD); Ht=TOP+sum(h+LAB+PAD for h in hs)
Sh=Image.new('RGB',(W,Ht),(255,255,255)); d=ImageDraw.Draw(Sh)
d.text((PAD,8),"Sheet sal_collar_jaw_b4153: Sal's collar beside the jaw. Left: a copy of the approved picture. Cells 1, 2 and 3 of each row: three kinds, their order drawn by lot for each row.",fill=(0,0,0),font=font)
y=TOP
for r,((tier,cam),h) in enumerate(zip(ROWS,hs)):
    w=660 if cam=='close' else 320
    names=['the copy, its head as wide as the cells\'' if cam=='close' else 'the copy']+[f'row {r+1}, cell {i+1}' + (', close, 1.5 x' if cam=='close' else ', from the seat, own size') for i in range(3)]
    ims=[copy(cam)]+[cell(k,tier,cam) for k in key[r]]
    for i,(im,nm) in enumerate(zip(ims,names)):
        x=PAD+i*(w+PAD); d.text((x,y+5),nm,fill=(0,0,0),font=font); Sh.paste(im,(x,y+LAB))
    y+=h+LAB+PAD
Sh.save(D+'/sheet_sal_collar_jaw_b4153.png'); print(Sh.size)
