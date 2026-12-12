import sys,json,numpy as np
from PIL import Image
d,key,x0,y0,x1,y1,out=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7]),sys.argv[7]
W,H=640,480
ch=' HoSTVC#?'
kind=np.fromfile(f'{d}/{key}.kind.u8',np.uint8).reshape(H,W)
for y in range(y0,y1+1): print(f'{y:3d} '+''.join(ch[k] for k in kind[y,x0:x1+1]))
