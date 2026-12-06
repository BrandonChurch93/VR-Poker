"""The 6x pair of each ear for B1272 (5): Brandon's file | built film | film with the piece | built rough | rough with the piece.
    python3 -B ear_pair_sheet.py <folder of <tag>.ear{L,R}.side.png stills> <out.jpg> [a note for the heading] [the built head's name, 3bd9ca54] [tiers, film,rough] [the heading's start]"""
import sys
from PIL import Image, ImageDraw, ImageFont
S=sys.argv[1]; out=sys.argv[2]; note=sys.argv[3] if len(sys.argv)>3 else ''
hd=sys.argv[4] if len(sys.argv)>4 else '3bd9ca54'; tiers=(sys.argv[5] if len(sys.argv)>5 else 'film,rough').split(','); title=sys.argv[6] if len(sys.argv)>6 else 'Sal: ears, the 6x pair of B1272 (5). '
cols=[('his','Brandon\'s file (Tripo)')]+[c for t in tiers for c in ((t+'.today',t+': built head of '+hd),(t+'.piece',t+': head with the piece'))]
rows=[('earL','his left ear, 6x, head at rest, from the side'),('earR','his right ear, 6x, head at rest, from the side')]
h=620; w=int(885*h/1076); pad=8; top=64; lab=30
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',19); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
except Exception: F=FB=ImageFont.load_default()
W=pad+len(cols)*(w+pad); Hh=top+len(rows)*(h+lab+pad)+pad
o=Image.new('RGB',(W,Hh),(150,150,150)); d=ImageDraw.Draw(o)
d.text((pad,6),title+note,font=FB,fill=(0,0,0))
for r,(e,rt) in enumerate(rows):
    y=top+r*(h+lab+pad)
    for c,(k,ct) in enumerate(cols):
        x=pad+c*(w+pad); d.text((x,y),ct+' | '+('his left' if e=='earL' else 'his right'),font=F,fill=(0,0,0))
        try: im=Image.open(S+'%s.%s.side.png'%(k,e)).convert('RGB').resize((w,h),Image.LANCZOS); o.paste(im,(x,y+lab))
        except Exception as ex: d.text((x+10,y+lab+10),'NOT DRAWN: '+str(ex)[:40],font=F,fill=(120,0,0))
o.save(out,quality=90); print(o.size)
