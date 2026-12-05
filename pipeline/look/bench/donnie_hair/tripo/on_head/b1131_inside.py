# how far inside the hair's outline does skin stand before the hair? For each picture point where the skin is nearest and hair lies 0.05 to 10 mm behind it:
# its distance in picture points (510 x 600 picture) to the nearest point that is neither hair nor such skin (bare skin, the room). A patch of skin enclosed by hair is far; a strip along the hairline is near.
import numpy as np, sys, json, os
from PIL import Image
from scipy import ndimage
H='/tmp/tripo/hair/b1131/'; out={}
for t in ('film','rough'):
    for v in ('seat0','seatL','seatR'):
        for h in ('as_is','compact','fit'):
            p=H+'p_%s/%s.%s.through.png'%(t,v,h)
            if not os.path.exists(p): continue
            m=np.asarray(Image.open(p).convert('L')); thr=m==255; hair=(m>0)&~thr; d=ndimage.distance_transform_edt(m>0); dd=d[thr]
            # and to the hair: a strip of skin over the hair's edge touches both
            lab,n=ndimage.label(thr,structure=np.ones((3,3))); enc=0
            for i in range(1,n+1):
                c=lab==i; ring=ndimage.binary_dilation(c,structure=np.ones((3,3)))&~c
                if ring.any() and (m[ring]>0).all(): enc+=int(c.sum())
            out['%s.%s.%s'%(t,v,h)]=dict(skinBeforeHair_px=int(thr.sum()),farthestFromBareSkinOrRoom_px=round(float(dd.max()),1) if len(dd) else 0,over2px=int((dd>2).sum()),over4px=int((dd>4).sum()),inPatchesWhollyRingedByHair_px=enc,hairNearest_px=int(hair.sum()))
            print(t,v,h,json.dumps(out['%s.%s.%s'%(t,v,h)]))
json.dump(out,open(H+'donnie.pair.inside.json','w'),indent=1)
