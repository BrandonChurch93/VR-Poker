# salopen3.py plain.png painted.png [plain_noshadow.png] : as salopen2.py, with the paint found by what it changed and its hue (a painted
# row in the lip's shade is dimmer than salopen2's fixed levels). Painted: upper row magenta, lower row cyan, tongue yellow.
# The opening = inside the box of the upper row's paint (grown 14 px to the left, 4 up, 70 down, none to the right, where the cigar lies),
# the px that the paint changed or that are darker than Y 60 in the plain still; largest blob, holes filled.
import sys,json,os,numpy as np
from PIL import Image
from scipy import ndimage
W=np.array([0.2126,0.7152,0.0722])
on,pt=[np.asarray(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:3]]
off=np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(float) if len(sys.argv)>3 else None
ch=np.abs(pt-on).sum(2)>40; r,g,b=pt[...,0],pt[...,1],pt[...,2]
mag=ch&(r>1.5*g)&(b>1.5*g)&(r>50)&(b>50); cy=ch&(g>1.25*r)&(b>1.2*r)&(g>50); ye=ch&(r>1.4*b)&(g>1.4*b)&(g>0.75*r)&(g>50)   # the game's tone curve pales a lit paint
lab,n=ndimage.label(mag); sizes=ndimage.sum(mag,lab,range(1,n+1)); big=np.isin(lab,1+np.nonzero(sizes>=0.05*sizes.max())[0])   # stray px of paint do not set the box
ys,xs=np.nonzero(big); gl,gu,gd=[int(v) for v in os.environ.get('GROW','14,4,70').split(',')]   # GROW=left,up,down in px; the seat's 3x still uses 14,4,70, a closer view more in proportion
x0,x1,y0,y1=max(0,xs.min()-gl),xs.max(),max(0,ys.min()-gu),min(on.shape[0]-1,ys.max()+gd)
box=np.zeros(on.shape[:2],bool); box[y0:y1+1,x0:x1+1]=True
m=box&(ch|((on@W)<60)); m=ndimage.binary_closing(m,iterations=1); lab,n=ndimage.label(m); sizes=ndimage.sum(m,lab,range(1,n+1)); op=ndimage.binary_fill_holes(lab==int(np.argmax(sizes))+1)
out={'box':[int(x0),int(y0),int(x1),int(y1)],'upperPaintWidthPx':int(xs.max()-xs.min()+1),'openingPx':int(op.sum()),'upperRowPx':int((op&mag).sum()),'lowerRowPx':int((op&cy).sum()),'tonguePx':int((op&ye).sum())}
rest=op&~mag
Y=on@W; out['shareDarkerThan20']=round(float((Y[op]<20).mean()),3); out['shareDarkerThan20NoUpperRow']=round(float((Y[rest]<20).mean()),3)
hol=op&~ch; out['hollowPx']=int(hol.sum()); out['hollowMedianSrgb']=np.median(on[hol],0).astype(int).tolist() if hol.any() else None; out['hollowMeanSrgb']=on[hol].mean(0).round(1).tolist() if hol.any() else None
if off is not None: Y2=off@W; out['shadowsOffShareDarkerThan20']=round(float((Y2[op]<20).mean()),3)
print(json.dumps(out))
