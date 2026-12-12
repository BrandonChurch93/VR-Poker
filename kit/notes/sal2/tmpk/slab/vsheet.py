import sys, json, numpy as np
from PIL import Image, ImageDraw
d,out=sys.argv[1],sys.argv[2]; tiers=sys.argv[3].split(',') if len(sys.argv)>3 else ['film','rough']
view=sys.argv[4] if len(sys.argv)>4 else 'near'
W,H=640,480
COL=np.array([[0,0,0],[225,120,110],[240,220,0],[235,225,200],[90,20,60],[40,40,110],[0,150,170],[255,0,0],[255,128,0]],np.uint8)
cells=[]
for t in tiers:
    info=json.load(open(f'{d}/{t}.json'))
    for mode in ('posed','zero'):
        row=[]
        for p in ('rest','turn','cards','laugh'):
            k=f'{t}.{p}.{view}'; b=info[k]
            kind=np.fromfile(f'{d}/{k}.kind.u8',np.uint8).reshape(H,W); zero=np.fromfile(f'{d}/{k}.zero.u8',np.uint8).reshape(H,W)
            face=np.fromfile(f'{d}/{k}.face.i8',np.int8).reshape(H,W); cov=np.fromfile(f'{d}/{k}.cov.u8',np.uint8).reshape(H,W)
            src=kind if mode=='posed' else zero
            img=COL[src].copy()
            if mode=='posed':
                img[(kind==0)&(cov==1)]=[255,0,255]
                img[(face==-1)&(kind!=1)&(kind!=2)&(kind!=0)]=[120,60,0]
                img[(kind==1)&(zero==5)]=[255,0,0]
            pad=30
            x0,x1,y0,y1=max(0,b['x0']-pad),min(W,b['x1']+pad),max(0,b['y0']-pad),min(H,b['y1']+pad)
            im=Image.fromarray(img); dr=ImageDraw.Draw(im); dr.rectangle([b['x0']-1,b['y0']-1,b['x1']+1,b['y1']+1],outline=(0,255,0))
            im=im.crop((x0,y0,x1,y1)); s=3 if view=='near' else 8
            im=im.resize((im.width*s,im.height*s),Image.NEAREST); ImageDraw.Draw(im).text((4,4),f'{t} {p} {view} {mode}',fill=(255,255,255))
            row.append(im)
        cells.append(row)
hh=[max(i.height for i in r) for r in cells]; ww=[max(r[c].width for r in cells) for c in range(4)]
sheet=Image.new('RGB',(sum(ww)+15,sum(hh)+5*len(hh)),(60,60,60)); y=0
for r,h in zip(cells,hh):
    x=0
    for c,im in enumerate(r): sheet.paste(im,(x,y)); x+=ww[c]+5
    y+=h+5
if sheet.width>2400: sheet=sheet.resize((2400,int(sheet.height*2400/sheet.width)),Image.LANCZOS)
sheet.save(out,quality=88); print(out,sheet.size)
