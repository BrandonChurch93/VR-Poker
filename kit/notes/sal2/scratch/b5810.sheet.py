# sheet.py: B5810 (1): one picture of the scratch stills: per tier and tick, the seat's still as drawn cut round the cigar's end
# and shown at 4 times (nearest px, nothing redrawn), the same with the thread's mesh not drawn, the difference times 16, and the
# lens still (4 times as long, from the same eye) cut round the end at its own size where it was drawn.
import json,os
from PIL import Image,ImageDraw
D='/tmp/k/b5810/'; cells=[]
for tier in ('rough','film'):
    for i in range(3):
        row=[]
        for nm in (f'crop.t{i}.seat.png',f'crop.t{i}.seat.nothread.png',f'crop.t{i}.seat.diffx16.png',f'crop.t{i}.lens.png'):
            p=D+tier+'/'+nm
            row.append(Image.open(p).convert('RGB') if os.path.exists(p) else None)
        cells.append((f'{tier}, smoke tick {i+1}',row))
cw=320; pad=8; top=22; head=44
W=4*(cw+pad)+pad; H=head+len(cells)*(cw+top+pad)
s=Image.new('RGB',(W,H),(24,24,24)); d=ImageDraw.Draw(s)
d.text((pad,6),'B5810 (1) SCRATCH STILLS, not a proof. Tree 47016648, from the seat at rest, 1280 by 960, night.later seed 1987.',fill=(230,230,230))
d.text((pad,24),'columns: seat still x4 (nearest px) | the same tick, thread not drawn (a count aid) | difference x16 | lens 4 times as long, own px',fill=(200,200,200))
y=head
for label,row in cells:
    d.text((pad,y+4),label,fill=(230,230,230))
    for k,im in enumerate(row):
        x=pad+k*(cw+pad)
        if im is None: d.text((x+8,y+top+8),'not drawn',fill=(150,150,150)); continue
        s.paste(im.resize((cw,cw),Image.NEAREST) if im.size!=(cw,cw) else im,(x,y+top))
    y+=cw+top+pad
s.save(D+'b5810.foot.png'); print(s.size, os.path.getsize(D+'b5810.foot.png'))
