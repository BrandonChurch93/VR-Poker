import json, sys, hashlib, os
from PIL import Image, ImageDraw, ImageFont
d='/tmp/fit/hs'; out=sys.argv[1]; cols=[('his','his file as it came'),('film','film tier at rest'),('rough','rough tier at rest')]; rows=['front','threequarter']
ims={(c,r):Image.open(f'{d}/{c}.{r}.png').convert('RGBA') for c,_ in cols for r in rows}; w,h=ims[('his','front')].size; g=8; top=64
S=Image.new('RGB',(3*w+2*g, top+2*h+g),(255,255,255)); dr=ImageDraw.Draw(S)
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',36)
except Exception: f=ImageFont.load_default(36)
for i,(c,lab) in enumerate(cols):
    tw=dr.textlength(lab,font=f); dr.text((i*(w+g)+(w-tw)/2, 12), lab, fill=(0,0,0), font=f)
    for j,r in enumerate(rows):
        cell=Image.new('RGB',(w,h),(150,150,150)); cell.paste(ims[(c,r)],(0,0),ims[(c,r)]); S.paste(cell,(i*(w+g), top+j*(h+g)))
S.save(out); recs={f'{c}.{r}':json.load(open(f'{d}/{c}.{r}.json')) for c,_ in cols for r in rows}
labels={recs[k]['commitLabel'] for k in recs}
json.dump(dict(file=os.path.basename(out), sha256=hashlib.sha256(open(out,'rb').read()).hexdigest(), px=list(S.size), eachFramePx=[w,h], columns=[l for _,l in cols], rows=['from the front','three-quarter, 35 degrees'],
  backdrop='plain grey 150 put behind each frame after the drawing; the drawing itself has no backdrop', writtenOnThePicture='the three column labels only', commitLabels=sorted(labels), frames=recs,
  toHisSurface=json.load(open(f'{d}/to_his_surface.json'))), open(out.replace('.png','.record.json'),'w'), indent=1); print(S.size, labels)
