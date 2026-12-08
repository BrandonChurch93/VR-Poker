import sys, json, numpy as np
from PIL import Image
sys.path.insert(0,'pipeline/look/bench/hands_tools')
from size_measure import sample, SEARCH
img=sys.argv[1]; edges=sys.argv[2]
im=Image.open(img).convert('RGB'); rgb=np.asarray(im,np.float32)/255
lum=rgb@np.array([0.2126,0.7152,0.0722],np.float32)
for i,e in enumerate(edges.split(';')):
    p,q=[np.array([float(v) for v in s.split(',')]) for s in e.split()]
    d=q-p; L=np.linalg.norm(d); d/=L; n=np.array([-d[1],d[0]])
    row=[]
    for t in np.linspace(0.15*L,0.85*L,max(12,int(L*0.7/4))):
        c=p+d*t; off=np.arange(-SEARCH,SEARCH+1,0.5)
        prof=sample(lum,c[0]+n[0]*off,c[1]+n[1]*off)
        g=np.abs(np.convolve(prof,[1,1,1,0,-1,-1,-1],mode='same')); g[:4]=0; g[-4:]=0
        k=int(np.argmax(g)); near=np.abs(off)<=2.5
        row.append(f"{off[k]:+.1f}/{g[k]:.2f}/e{g[near].max():.2f}")
    print('card',i+1,' '.join(row))
    # one profile at the middle
    c=p+d*0.5*L; off=np.arange(-SEARCH,SEARCH+1,1.0); prof=sample(lum,c[0]+n[0]*off,c[1]+n[1]*off)
    print('  mid profile', ' '.join(f"{v:.2f}" for v in prof))
