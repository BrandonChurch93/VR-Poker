# SCRATCH cols3.py <still>...: the upper row's silhouette from the still with one paint and one normal (rough, laugh, close); each still's dark columns inside it
import sys,numpy as np
from PIL import Image
def load(p):
    a=np.asarray(Image.open(p).convert('RGB').crop((642,443,962,661))).astype(float)/255
    return a@np.array([0.2126,0.7152,0.0722]), (a.max(2)-a.min(2))/(a.max(2)+1e-6)
lum,sat=load('/tmp/slit/st/sl_colour_normal_rough_laugh_26.3.png'); tooth=(lum>0.55)&(sat<0.30); ys,xs=np.nonzero(tooth); ymid=(ys.min()+ys.max())//2
mask=np.zeros_like(tooth)
for x in range(tooth.shape[1]):
    col=np.nonzero(tooth[:,x])[0]
    if not len(col) or col[0]>ymid: continue
    y=col[0]; e=y
    while e+1<tooth.shape[0] and tooth[e+1,x]: e+=1
    mask[y:e+1,x]=True
xs=np.nonzero(mask.any(0))[0]
def runs(sel):
    out=[]
    for x in sel:
        if out and out[-1][1]==x-1: out[-1][1]=x
        else: out.append([x,x])
    return ' '.join('%d+%d'%(a,b-a+1) for a,b in out)
for p in sys.argv[1:]:
    l,_=load(p); cm=np.array([l[mask[:,x],x].mean() for x in xs]); med=np.median(cm); o=[]
    for bar in (0.8,0.7):
        d=(cm<bar*med)&(xs>xs.min()+6)&(xs<xs.max()-6); o.append('under %.1f: %d columns (%s)'%(bar,d.sum(),runs([int(v) for v in xs[d]])))
    print('%-34s'%p.split('/')[-1],'; '.join(o),'; row mean %.3f'%l[mask].mean())
