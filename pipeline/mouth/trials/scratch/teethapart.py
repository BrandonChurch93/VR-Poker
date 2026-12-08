import sys, numpy as np
from PIL import Image
# teethapart.py <plain still> <teeth-coloured still>: px of the lower back teeth (first premolar, second premolar, first molar, his left)
# that lie higher in the still than the canine's highest px (the row's top at its end)
a=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float); b=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
d=np.abs(a-b).sum(2)>40; hi=a.max(2); n=(a/np.maximum(hi[...,None],1)>0.6).astype(int)
def m(c): return d&(np.abs(n-np.array(c)).sum(2)==0)
can=m((0,0,1)); top=np.nonzero(can)[0].min() if can.any() else None
out={}
for k,c in (('premolar1',(1,1,0)),('premolar2',(0,1,1)),('molar1',(1,0,1))):
    mm=m(c); ys,xs=np.nonzero(mm); out[k]={'px':int(mm.sum()),'aboveTheCaninesTop':int((ys<top).sum()),'highestRow':int(ys.min()) if len(ys) else None}
print(sys.argv[2].split('/')[-2],sys.argv[2].split('_')[-1],'the canine\'s top row',int(top),out,'sum above',sum(v['aboveTheCaninesTop'] for v in out.values()))
