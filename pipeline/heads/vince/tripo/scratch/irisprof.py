# irisprof.py <pair>: mean of R,G,B by radius about the iris's true middle (its box's bottom less its half width: the lid cuts the box's top), shares of the half width
import sys, json, subprocess, numpy as np
from PIL import Image
R='/home/user/workspace/VR-Poker'; pic=sys.argv[1]
im=np.asarray(Image.open(pic).convert('RGB')).astype(float)
for name,x0 in (('F2',0),('this',1200)):
    j=json.loads(subprocess.run(['python3',R+'/pipeline/heads/vince/eye_measure.py',pic,str(x0),'0',str(x0+1200),'896'],capture_output=True,text=True,cwd=R).stdout)
    A=im[:,x0:x0+1200]; yy,xx=np.mgrid[0:896,0:1200]
    for e in j['eyes']:
        b=e['px']['iris']; o=e['px']['opening']; cx,rad=(b[0]+b[2])/2,(b[2]-b[0])/2; cy=b[3]-rad
        r=np.hypot(xx-cx,yy-cy)/rad; ins=(yy>o[1]+1)&(yy<o[3]-1)&(A.max(2)<110)
        print(name,' '.join('%.1f:%d'%(lo,A.mean(2)[ins&(r>=lo)&(r<lo+0.1)].mean()) for lo in np.arange(0,0.95,0.1)), ' inside 0.6:', [round(float(A[:,:,k][ins&(r<0.6)].mean()),1) for k in range(3)], ' 0.75 to 0.95:', [round(float(A[:,:,k][ins&(r>=0.75)&(r<0.95)].mean()),1) for k in range(3)])
