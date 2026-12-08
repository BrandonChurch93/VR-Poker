# SCRATCH B4129: of the wings' px in view, the share that are head px with nothing else drawn (by the head's file height),
# and the readers' "height beside the jaw": the upright run of the collar's upper edge within 0.03 W of head px in view (W = the wings' width, outer edge to outer edge).
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
import os
YM=int(os.environ.get('YMAX','100000'))
def run(d,tier):
    wing=np.asarray(Image.open(f'{d}/{tier}.wing.png').convert('L'))>128
    ha=np.asarray(Image.open(f'{d}/{tier}.headalone.png').convert('RGB')).astype(int)
    head_alone=ha[...,0]>128; hy=ha[...,1]/255.0
    head_view=np.asarray(Image.open(f'{d}/{tier}.head.png').convert('L'))>128
    wing=wing.copy(); wing[YM:]=False; head_view=head_view.copy(); head_view[YM:]=False
    n=int(wing.sum()); ys,xs=np.nonzero(wing); W=xs.max()-xs.min()+1
    hn=np.asarray(Image.open(f'{d}/{tier}.headnowing.png').convert('L'))>128
    ov=wing&head_alone
    o2=wing&hn
    out=[f'{d.split("/")[-1]} {tier}: wings in view {n} px, box x{xs.min()}-{xs.max()} y{ys.min()}-{ys.max()}, W {W}; over head px (head alone) {int(ov.sum())} = {ov.sum()/n:.3f}; OVER HEAD PX IN VIEW WITH THE WINGS NOT DRAWN {int(o2.sum())} = {o2.sum()/n:.3f}']
    if o2.sum():
        y2,x2=np.nonzero(o2); out.append(f'   those px: box x{x2.min()}-{x2.max()} y{y2.min()}-{y2.max()}; left of the middle {int((x2<(xs.min()+xs.max())/2).sum())}, right {int((x2>=(xs.min()+xs.max())/2).sum())}')
    if ov.sum():
        hv=hy[ov]; out.append('   by the head\'s file height (0 lowest, 1 highest): '+', '.join(f'{a:.2f}-{b:.2f}: {int(((hv>=a)&(hv<b)).sum())}' for a,b in ((0,0.1),(0.1,0.2),(0.2,0.3),(0.3,0.4),(0.4,0.5),(0.5,1.01))))
    # upper edge and its gap to head px in view
    dist=ndi.distance_transform_edt(~head_view)
    xc=(xs.min()+xs.max())/2
    for nm,sel in (('left',lambda x:x<xc),('right',lambda x:x>=xc)):
        pts=[]
        for x in range(xs.min(),xs.max()+1):
            if not sel(x): continue
            col=np.nonzero(wing[:,x])[0]
            if len(col)==0: continue
            y=col.min(); g=dist[y,x]-1
            if g<=0.03*W: pts.append(y)
        out.append(f'   {nm}: upper edge within 0.03 W of head px in view on {len(pts)} columns; run y{min(pts) if pts else 0}-{max(pts) if pts else 0} = {((max(pts)-min(pts)+1)/W if pts else 0):.3f} W')
    return '\n'.join(out)
for a in sys.argv[1:]:
    d,tier=a.rsplit(':',1); print(run(d,tier))
