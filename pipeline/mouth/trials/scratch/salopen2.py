# salopen2.py on.png off.png painted.png : the opening = inside the box of the upper row's paint (grown 14 px to the left, 4 up, 45 down,
# none to the right, where the cigar lies), the px that the paint changed or that are darker than Y 60 with shadows on; largest blob, holes filled.
import sys,numpy as np
from PIL import Image
from scipy import ndimage
W=np.array([0.2126,0.7152,0.0722])
on,off,pt=[np.asarray(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:4]]
mag=(pt[...,0]>150)&(pt[...,2]>150)&(pt[...,1]<90); ys,xs=np.nonzero(mag); x0,x1,y0,y1=xs.min()-14,xs.max(),ys.min()-4,ys.max()+45
box=np.zeros(on.shape[:2],bool); box[y0:y1+1,x0:x1+1]=True
m=box&((np.abs(pt-on).sum(2)>40)|((on@W)<60)); m=ndimage.binary_closing(m,iterations=1); lab,n=ndimage.label(m); sizes=ndimage.sum(m,lab,range(1,n+1)); op=ndimage.binary_fill_holes(lab==int(np.argmax(sizes))+1)
teeth=op&(np.abs(pt-on).sum(2)>40)&mag; rest=op&~teeth
ys,xs=np.nonzero(op); print('  opening px',int(op.sum()),'box',[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())],'upper row px',int(teeth.sum()),'the rest px',int(rest.sum()))
for nm,a in (('shadows on ',on),('shadows off',off)):
    Y=a@W; print('  ',nm,'of the opening darker than 20:',round(float((Y[op]<20).mean()),3),'| of the rest (no teeth) darker than 20:',round(float((Y[rest]<20).mean()),3),'darker than 8:',round(float((Y[rest]<8).mean()),3),'median sRGB of the rest',np.median(a[rest],0).astype(int).tolist(),'mean Y of the rest',round(float(Y[rest].mean()),1))
p=pt[op]; r,g,b=p[:,0],p[:,1],p[:,2]
print('   painted: lower teeth (cyan) px',int(((g>90)&(b>90)&(r<0.5*np.minimum(g,b))).sum()),'| tongue (yellow) px',int(((r>90)&(g>70)&(b<0.35*np.minimum(r,g))&(g>0.6*r)).sum()))
