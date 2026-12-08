import sys, numpy as np, os
from PIL import Image
YM=int(os.environ.get('YMAX','100000'))
def L(f):
    a=(np.asarray(Image.open(f).convert('L'))>128).copy(); a[YM:]=False; return a
d,tier,thr=sys.argv[1],sys.argv[2],float(sys.argv[3])
w=L(f'{d}/{tier}.wing.png'); ha=np.asarray(Image.open(f'{d}/{tier}.headalone.png').convert('RGB')).astype(int); hn=L(f'{d}/{tier}.headnowing.png')
f=w&hn&(ha[...,1]/255>=thr)
st=np.asarray(Image.open(f'{d}/{tier}.still.png').convert('RGB')).copy(); st[f]=(255,0,0)
low=w&hn&(ha[...,1]/255<thr); st[low]=(0,90,255)
ys,xs=np.nonzero(w); x0,x1,y0,y1=xs.min()-10,xs.max()+10,ys.min()-10,ys.max()+10
print(d,tier,'red (over face):',int(f.sum()),'blue (over head under the height):',int(low.sum()),'of',int(w.sum()))
if f.sum():
    yy,xx=np.nonzero(f); print(' red box x',xx.min(),xx.max(),'y',yy.min(),yy.max(), 'left of 384:',int((xx<st.shape[1]//2).sum()))
    hs=ha[...,1][f]/255; print(' red heights: ',np.round(np.percentile(hs,[0,25,50,75,100]),3))
im=Image.fromarray(st).crop((max(0,x0),max(0,y0),x1,y1)); s=3 if im.size[0]<350 else 2.5
im.resize((int(im.size[0]*s),int(im.size[1]*s)),Image.NEAREST).save('mark_look.png')
