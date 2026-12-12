# whole.py <viewdir> <tier>: per view, the cut-off px of shirt with pieces told in the box only against pieces told over the whole picture
import sys, json, numpy as np
from scipy import ndimage
d,t=sys.argv[1:3]; W,H=640,480
info=json.load(open(f'{d}/{t}.json'))
for p in ('rest','turn','cards','laugh'):
  for view in ('near','seat'):
    k=f'{t}.{p}.{view}'; b=info[k]
    kind=np.fromfile(f'{d}/{k}.kind.u8',np.uint8).reshape(H,W); face=np.fromfile(f'{d}/{k}.face.i8',np.int8).reshape(H,W)
    box=np.zeros((H,W),bool); box[b['y0']:b['y1']+1,b['x0']:b['x1']+1]=True
    shAll=(kind==3)&(face!=-1); sh=box&shAll
    lab,n=ndimage.label(sh); sz=ndimage.sum(sh,lab,range(1,n+1)); big=1+int(np.argmax(sz)); a=int((sh&(lab!=big)).sum())
    labW,nW=ndimage.label(shAll); szb=ndimage.sum(sh,labW,range(1,nW+1)); bigW=1+int(np.argmax(szb)); bW=int((sh&(labW!=bigW)).sum())
    fr=sh&(labW!=bigW); ys,xs=np.nonzero(fr)
    print(f'{k}: in the box {a}, over the whole picture {bW}', (f'rows {ys.min()}..{ys.max()} x {xs.min()}..{xs.max()}' if bW else ''))
