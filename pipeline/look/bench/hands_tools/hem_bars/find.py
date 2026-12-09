"""find.py FILE x0,x1,y0,y1 [step]: an upright cuff (cuff above, sleeve below): in each column the row of the steepest fall of luma downward
(blur 3 px down, 3 px along), median over 31 columns; prints points every `step` px and the box's width."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
f=sys.argv[1]; x0,x1,y0,y1=[int(v) for v in sys.argv[2].split(',')]; step=int(sys.argv[3]) if len(sys.argv)>3 else 16
L=np.asarray(Image.open(f).convert('RGB'),dtype=float)@[0.2126,0.7152,0.0722]
g=ndi.gaussian_filter(L[y0:y1,x0:x1],(3,3)); d=np.diff(g,axis=0)
y=np.argmin(d,axis=0).astype(float); y=ndi.median_filter(y,31); y=ndi.gaussian_filter1d(y,6)
print(';'.join('%d,%.1f'%(x0+i,y0+y[i]+0.5) for i in range(0,x1-x0,step)))
