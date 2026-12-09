# skinlvl.py <before rough dir> <after rough dir> <film dir>: the skin's pixels (rough's head primitive where film shows skin), lit level before and after
import sys, json, numpy as np
from PIL import Image
def one(d,t,face,k): return Image.open(f'{d}/{t}.{face}.seat3x.{k}.png')
def run(bd,ad,fd):
    out={}
    for face in ('rest','laughPeakHeadBack'):
        m=(np.asarray(one(ad,'rough',face,'skin').convert('L'))>127)&(np.asarray(one(fd,'film',face,'skin').convert('L'))>127)
        W=np.array([0.2126,0.7152,0.0722])
        a=np.asarray(one(bd,'rough',face,'lit').convert('RGB')).astype(float)@W; b=np.asarray(one(ad,'rough',face,'lit').convert('RGB')).astype(float)@W
        d=np.abs(b-a)[m]
        out[face]=dict(skinPixels=int(m.sum()),meanBefore=round(float(a[m].mean()),3),meanAfter=round(float(b[m].mean()),3),changedByMoreThan2Levels=int((d>2).sum()),in1000=round(float((d>2).mean()*1000),3),largestChange=round(float(d.max()),1))
    return out
if __name__=='__main__': print(json.dumps(run(*sys.argv[1:4])))
