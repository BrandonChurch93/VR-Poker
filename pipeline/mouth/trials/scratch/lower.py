# lower.py still... : the lower row's middle Y over the lit lower lip's beside it and over the eye whites', all on one still
# (the game's own laugh at its peak from the seat at 3x). Teeth and whites are told from skin and tongue by green over
# red (teeth 0.83 to 0.86, whites 0.77, lit skin 0.57 to 0.63, tongue 0.38 to 0.48): over 0.78 for the teeth, over 0.72
# for the whites. The upper row: the largest such patch in the upper half of the mouth's window; the lower row: the
# patches under it. The lip: the skin (green over red under 0.70) in a box 3 to 13 px under the lower row's lowest line,
# as wide as the row. The whites: the patches of the eyes' window, catchlights (Y over 235) left out.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
W=np.array([0.2126,0.7152,0.0722])
def read(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); l=a@W; gr=a[...,1]/np.maximum(a[...,0],1)
    x0,y0,x1,y1=430,490,636,640
    m=np.zeros(l.shape,bool); m[y0:y1,x0:x1]=((l>60)&(gr>0.78))[y0:y1,x0:x1]
    lab,n=ndimage.label(m); sl=ndimage.find_objects(lab); sizes=ndimage.sum(m,lab,range(1,n+1))
    up=max([i for i in range(n) if sl[i][0].start<575],key=lambda i:sizes[i]); upb=sl[up][0].stop
    low=[i for i in range(n) if sl[i][0].start>upb+8 and sizes[i]>=3]
    lm=np.isin(lab,[i+1 for i in low]); ys,xs=np.nonzero(lm)
    box=np.zeros(l.shape,bool); box[ys.max()+3:ys.max()+13, xs.min():xs.max()+1]=True; box&=gr<0.70
    wm=np.zeros(l.shape,bool); wm[385:408,400:680]=((l>90)&(l<=235)&(gr>0.72))[385:408,400:680]
    return dict(upperY=round(float(np.median(l[lab==up+1])),1), lowerPx=int(lm.sum()), lowerBox=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())],
                lowerY=round(float(np.median(l[lm])),1), lowerRgb=[int(v) for v in a[lm].mean(0).round()], lipPx=int(box.sum()), lipY=round(float(np.median(l[box])),1), lipRgb=[int(v) for v in a[box].mean(0).round()],
                whitesPx=int(wm.sum()), whitesY=round(float(np.median(l[wm])),1), whitesRgb=[int(v) for v in a[wm].mean(0).round()])
if __name__=='__main__':
    for p in sys.argv[1:]:
        r=read(p); print('/'.join(p.split('/')[-2:]), r, '| lower/lip', round(r['lowerY']/r['lipY'],3), 'lower/whites', round(r['lowerY']/r['whitesY'],3), 'lower/upper', round(r['lowerY']/r['upperY'],3))
