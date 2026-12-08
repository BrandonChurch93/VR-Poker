import sys, numpy as np
from PIL import Image
# teethcount.py <plain still> <still with the teeth coloured> : px of each lower tooth on his left
a=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float); b=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
d=np.abs(a-b).sum(2)>40
names={'central':(1,0,0),'lateral':(0,1,0),'canine':(0,0,1),'premolar1':(1,1,0),'premolar2':(0,1,1),'molar1':(1,0,1)}
hi=a.max(2); n=a/np.maximum(hi[...,None],1); out={}
for k,c in names.items():
    m=d&(np.abs((n>0.6).astype(int)-np.array(c)).sum(2)==0); out[k]=int(m.sum())
print(sys.argv[2].split('/')[-2],sys.argv[2].split('_')[-1],out)
