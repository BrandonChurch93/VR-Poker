# SCRATCH: the upper row's silhouette is read on the still with one paint and one normal; each still's light per column inside it
import sys,numpy as np
from PIL import Image
def load(p):
    a=np.asarray(Image.open(p).convert('RGB').crop((642,443,962,661))).astype(float)/255
    return a@np.array([0.2126,0.7152,0.0722]), (a.max(2)-a.min(2))/(a.max(2)+1e-6)
tier=sys.argv[1]; base={'rough':'/tmp/s64/st/akr_rough_laugh_26.3.png','film':'/tmp/s64/st/akf_film_laugh_26.3.png'}[tier]
lum,sat=load(f'/tmp/slit/st/sl_colour_normal_{tier}_laugh_26.3.png'); tooth=(lum>0.55)&(sat<0.30); ys,xs=np.nonzero(tooth); ymid=(ys.min()+ys.max())//2
# upper row: per column the first run of tooth px from the top
mask=np.zeros_like(tooth)
for x in range(tooth.shape[1]):
    col=np.nonzero(tooth[:,x])[0]
    if not len(col): continue
    y=col[0]; 
    if y>ymid: continue
    e=y
    while e+1<tooth.shape[0] and tooth[e+1,x]: e+=1
    mask[y:e+1,x]=True
xs=np.nonzero(mask.any(0))[0]; print(tier,'silhouette columns',xs.min(),'to',xs.max(),'px',int(mask.sum()))
for nm,p in (('as built',base),('one paint',f'/tmp/slit/st/sl_colour_{tier}_laugh_26.3.png'),('one normal',f'/tmp/slit/st/sl_normal_{tier}_laugh_26.3.png'),('both',f'/tmp/slit/st/sl_colour_normal_{tier}_laugh_26.3.png')):
    l,_=load(p); cm=np.array([l[mask[:,x],x].mean() for x in xs]); med=np.median(cm)
    out=[]
    for bar in (0.8,0.7):
        d=cm<bar*med; runs=[]; i=0
        while i<len(d):
            if d[i]:
                s=i
                while i<len(d) and d[i]: i+=1
                runs.append((int(xs[s]),i-s))
            else: i+=1
        inner=[r for r in runs if r[0]>xs.min()+6 and r[0]+r[1]<xs.max()-6]
        out.append('under %.1f: %d columns in %d runs inside %s'%(bar,sum(w for _,w in inner),len(inner),inner))
    print(' %-10s median %.3f; %s; %s'%(nm,med,out[0],out[1]))
