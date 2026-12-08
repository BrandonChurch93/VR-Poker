# salopen.py on.png off.png painted.png : opening = px the paint of the head's own inside (parts 1..5) changed, holes filled,
# largest blob near the still's middle. Inside it, on each still: share darker than 20 of 255 (Rec.709 Y), median sRGB,
# and by the paint's colour what stands there (painted still): upper teeth magenta, lower teeth cyan, tongue yellow.
import sys,numpy as np
from PIL import Image
from scipy import ndimage
W=np.array([0.2126,0.7152,0.0722])
on,off,pt=[np.asarray(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:4]]
d=np.abs(pt-on).sum(2)>40
d=ndimage.binary_closing(d,iterations=2); d=ndimage.binary_fill_holes(d)
lab,n=ndimage.label(d); 
if n==0: print('no painted px'); sys.exit()
sizes=ndimage.sum(d,lab,range(1,n+1)); k=int(np.argmax(sizes))+1; op=lab==k
ys,xs=np.nonzero(op); print('opening px',int(op.sum()),'box',[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())])
for nm,a in (('shadows on',on),('shadows off',off)):
    Y=a[op]@W; print(' ',nm,'share darker than 20:',round(float((Y<20).mean()),3),'darker than 40:',round(float((Y<40).mean()),3),'median sRGB',np.median(a[op],0).astype(int).tolist(),'mean Y',round(float(Y.mean()),1))
p=pt[op]; r,g,b=p[:,0],p[:,1],p[:,2]; mx=p.max(1)
mag=(r>90)&(b>90)&(g<0.5*np.minimum(r,b)); cy=(g>90)&(b>90)&(r<0.5*np.minimum(g,b)); ye=(r>90)&(g>70)&(b<0.35*np.minimum(r,g))&(g>0.6*r)
print('  painted still inside the opening: upper teeth (magenta) px',int(mag.sum()),'| lower teeth (cyan) px',int(cy.sum()),'| tongue (yellow) px',int(ye.sum()),'| of',len(p))
if len(sys.argv)>4:
    im=Image.fromarray(pt.astype('uint8')); im.save(sys.argv[4])
