import json,sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
def run(d,label,out):
    A=np.asarray(Image.open(d+'/A.png').convert('RGB')).astype(int)
    B=np.asarray(Image.open(d+'/B.png').convert('RGB')).astype(int)
    C=np.asarray(Image.open(d+'/C.png').convert('RGB')).astype(int)
    j=json.load(open(d+'/draw.json'))
    res={}
    for n,X in (('B',B),('C',C)):
        df=np.abs(X-A).max(axis=2)>8
        col=(X[:,:,0]>180)&(X[:,:,2]>180)&(X[:,:,1]<90)
        ys,xs=np.nonzero(df)
        bb=(int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max())) if len(xs) else None
        res[n]=(int(df.sum()),int(col.sum()),bb)
    px=np.array(j['px']); pb=(int(px[:,0].min()),int(px[:,0].max()),int(px[:,1].min()),int(px[:,1].max()))
    print(label,'size',A.shape,'B changed',res['B'],'C changed',res['C'],'points bbox',pb,'n',j['n'],'B/C %', round(100*res['B'][0]/max(1,res['C'][0]),1))
    cx=(pb[0]+pb[1])//2; cy=(pb[2]+pb[3])//2
    x0=max(0,min(1280-424,cx-212)); y0=max(0,min(960-318,cy-159))
    W=1280; pr=Image.new('RGB',(W,1322),(20,20,20)); dr=ImageDraw.Draw(pr)
    try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
    except Exception: f=ImageFont.load_default()
    names=['A as drawn (for the lead\'s eye)','B points painted under the depth test','C points painted over all']
    for i,(n,X) in enumerate((('A',A),('B',B),('C',C))):
        im=Image.fromarray(X.astype('uint8')).crop((x0,y0,x0+424,y0+318))
        pr.paste(im,(2+i*426,22)); dr.text((4+i*426,4),names[i],font=f,fill=(230,230,230))
    dr.text((4,344),label+' | crop 424x318 at x %d y %d, 1:1 | whole frame C below | B changed %d px (%d by colour), C changed %d px (%d by colour)'%(x0,y0,res['B'][0],res['B'][1],res['C'][0],res['C'][1]),font=f,fill=(230,230,230))
    pr.paste(Image.fromarray(C.astype('uint8')),(0,362))
    pr.save(out)
run('/dev/shm/b6220/w.film','B6236 (2) film night 7 age 4','/dev/shm/b6220/w.film/print.b6236-2.film.n7.age04.png')
run('/dev/shm/b6220/w.rough','B6236 (2) rough night 12 age 12','/dev/shm/b6220/w.rough/print.b6236-2.rough.n12.age12.png')
