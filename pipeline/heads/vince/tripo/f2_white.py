"""f2_white.py <a COPY of F2 outside references/approved> <out dir>: F2's laughing eyes on a copy of F2. The white each side of the disc is a HAND-SET region (polygons set by eye on the
8x crop, listed below); the disc is by colour (value under DARK, its glint filled). Printed per eye: px at 8x, each side's white
as a share of the slit's px (white both sides + disc) and as a share of the slit's width."""
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
DARK=0.30; S=8
EYES=(('pictureLeft (his right)',(1650,355,1770,405),[(255,274),(300,251),(350,233),(410,216),(415,272)],[(652,272),(660,203),(700,222),(740,246),(762,264),(700,270)]),
      ('pictureRight (his left)',(1810,355,1930,405),[(318,262),(318,222),(340,205),(400,192),(462,188),(470,262)],[(700,265),(706,182),(760,200),(810,226),(850,254),(868,270)]))
assert 'references/approved' not in sys.argv[1], 'read a copy'
im=Image.open(sys.argv[1]).convert('RGB'); res={}; outs=[]
for nm,box,pl,pr in EYES:
    c=im.crop(box).resize(((box[2]-box[0])*S,(box[3]-box[1])*S),Image.LANCZOS); A=np.asarray(c,float)/255; mx=A.max(2)
    d=mx<DARK; lab,n=ndimage.label(d); big=1+np.argmax(ndimage.sum(d,lab,range(1,n+1))); d=ndimage.binary_fill_holes(lab==big)
    def poly(p):
        m=Image.new('1',c.size,0); ImageDraw.Draw(m).polygon(p,fill=1); return np.asarray(m,bool)&~d
    wl=poly(pl); wr=poly(pr); slit=wl|wr|d; sx=np.where(slit.any(0))[0]; ys,xs=np.where(d); tot=int(slit.sum()); wdt=int(sx.max()-sx.min()+1)
    res[nm]={'slitPxAt8x':tot,'discPx':int(d.sum()),'whitePx':[int(wl.sum()),int(wr.sum())],'whiteShareOfTheSlitsPx':[round(wl.sum()/tot,3),round(wr.sum()/tot,3)],'slitWidthPx':wdt,'discWidthPx':int(xs.max()-xs.min()+1),
             'whiteShareOfTheSlitsWidth':[round((xs.min()-sx.min())/wdt,3),round((sx.max()-xs.max())/wdt,3)],'discShareOfTheSlitsWidth':round((xs.max()-xs.min()+1)/wdt,3),'slitHeightAtTheDiscsMiddlePx':int(slit[:,int(round(xs.mean()))].sum()),
             'whitesMiddleColour':[[int(v) for v in np.median((A*255)[m],0)] for m in (wl,wr)]}
    o=(A*255).astype(np.uint8).copy(); o[wl|wr]=(0,255,0); o[d]=(255,0,0); outs.append(np.concatenate([(A*255).astype(np.uint8),o],0))
print(json.dumps(res,indent=1)); Image.fromarray(np.concatenate(outs,1)).save(sys.argv[2]+'/f2_mask.png'); json.dump(res,open(sys.argv[2]+'/f2_white.json','w'),indent=1)
