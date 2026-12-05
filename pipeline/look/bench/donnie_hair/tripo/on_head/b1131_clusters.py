import numpy as np, sys, json
from PIL import Image
from scipy import ndimage
H='/tmp/tripo/hair/b1131/'
for t in sys.argv[1:]:
    for v in ('seat0','seatL','seatR'):
        ma=np.asarray(Image.open(H+'p_%s/%s.as_is.through.png'%(t,v)).convert('L')); mb=np.asarray(Image.open(H+'p_%s/%s.fit.through.png'%(t,v)).convert('L'))
        for nm,m in (('as_is',ma==255),('fit',mb==255)):
            lab,n=ndimage.label(m,structure=np.ones((3,3))); sl=ndimage.find_objects(lab); sz=ndimage.sum(m,lab,range(1,n+1)); o=np.argsort(-sz)[:6]
            print(t,v,nm,'total',int(m.sum()),'clusters',n,[(int(sz[i]),sl[i][1].start,sl[i][0].start,sl[i][1].stop,sl[i][0].stop) for i in o])
