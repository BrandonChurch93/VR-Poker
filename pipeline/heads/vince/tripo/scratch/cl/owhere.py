import sys, numpy as np; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'); sys.argv=[sys.argv[0]]+sys.argv[1:]
from PIL import Image
import importlib.util
src=open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/outline_px.py').read().split("\ndef inside")[0]
before,trial=sys.argv[1],sys.argv[2]; g={}; sys.argv=['x','a','b','c','d','0']; exec(src,g)
for t in ('film','rough'):
    a0,b0=g['masks'](before,t); a1,b1=g['masks'](trial,t); d=a0&~a1; e=a1&~a0
    ys,xs=np.nonzero(d); print(t,'opening lost',d.sum(),'gained',e.sum())
    cols=np.nonzero(d.any(0))[0]
    print('  by column (x in the frame: px lost, y range):',' '.join('%d:%d(%d-%d)'%(x+400,d[:,x].sum(),np.nonzero(d[:,x])[0].min()+330,np.nonzero(d[:,x])[0].max()+330) for x in cols if d[:,x].sum()>=2)[:1500])
