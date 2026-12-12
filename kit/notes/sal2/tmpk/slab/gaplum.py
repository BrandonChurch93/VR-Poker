# gaplum.py <stills dir> [tiers]: the lit px of shirt in the collar row's two jaw boxes (x 0.20..0.30 and 0.60..0.68 of the width, y 0.25..0.44 of the height): count, lum (Rec. 601) least, 5th percentile, median, and px under lum 45
import sys, numpy as np
from PIL import Image
d=sys.argv[1]
for tier in (sys.argv[2].split(',') if len(sys.argv)>2 else ['rough','film']):
  for t in ('t0','t58','t124'):
    a=np.asarray(Image.open(f'{d}/{tier}.{t}.png').convert('RGB')).astype(float); i=np.asarray(Image.open(f'{d}/{tier}.{t}.id.png').convert('RGB')).astype(int)
    H,W=a.shape[:2]; lum=0.299*a[:,:,0]+0.587*a[:,:,1]+0.114*a[:,:,2]
    sh=(i[:,:,0]<60)&(i[:,:,1]>200)&(i[:,:,2]<60)
    y0,y1=int(H*0.25),int(H*0.44)
    for nm,(x0,x1) in (('left',(int(W*0.20),int(W*0.30))),('right',(int(W*0.60),int(W*0.68)))):
        m=sh[y0:y1,x0:x1]; l=lum[y0:y1,x0:x1][m]
        print(f'{tier} {t} {nm}: shirt px {int(m.sum())}'+(f', lum least {l.min():.0f}, 5th {np.percentile(l,5):.0f}, median {np.median(l):.0f}, under 45: {int((l<45).sum())}' if m.sum() else ''))
