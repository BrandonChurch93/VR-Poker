# dsheet.py dir tiers out [faces] [views] : the game's stills of Donnie cut round the mouth, above the collar
import sys
from PIL import Image
d,tiers,out=sys.argv[1],sys.argv[2].split(','),sys.argv[3]
faces=sys.argv[4].split(',') if len(sys.argv)>4 else ['rest','smile','laugh']
views=sys.argv[5].split(',') if len(sys.argv)>5 else ['seat','front','left34']
box={'seat':(434,478,714,700),'front':(480,480,960,860),'left34':(320,480,800,860),'right34Near':(480,480,960,860),'frontNear':(480,480,960,860),'left34Near':(320,480,800,860)}
CW,CH=360,285; rows=[]
for t in tiers:
    for f in faces:
        row=Image.new('RGB',(CW*len(views),CH),(40,40,40))
        for k,v in enumerate(views):
            try: im=Image.open(f'{d}/donnie_{t}_{v}_{f}.png').convert('RGB').crop(box[v]).resize((CW,CH),Image.LANCZOS)
            except FileNotFoundError: continue
            row.paste(im,(k*CW,0))
        rows.append(row)
s=Image.new('RGB',(CW*len(views),CH*len(rows)))
for k,r in enumerate(rows): s.paste(r,(0,k*CH))
s.save(out,quality=90); print(out,s.size)
