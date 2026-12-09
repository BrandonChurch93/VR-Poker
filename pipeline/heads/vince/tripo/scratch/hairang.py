# hairang.py <rough dir> <film dir>: the hair's pixels from the seat at 3x (rough's head primitive where film shows neither skin nor nothing; the largest island)
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def one(d,t,face,k): return Image.open(f'{d}/{t}.{face}.seat3x.{k}.png')
def run(rd,fd):
    out={}
    for face in ('rest','laughPeakHeadBack'):
        rs=np.asarray(one(rd,'rough',face,'skin').convert('L'))>127; fs=np.asarray(one(fd,'film',face,'skin').convert('L'))>127; fh=np.asarray(one(fd,'film',face,'solo').convert('L'))>127
        m=rs&~fs&fh; lab,n=ndi.label(m); sizes=ndi.sum(m,lab,range(1,n+1)); hair=lab==(1+int(np.argmax(sizes)))
        inner=ndi.binary_erosion(hair,iterations=8)
        def nrm(d,t):
            a=np.asarray(one(d,t,face,'normals').convert('RGB')).astype(float)/255*2-1; return a/np.maximum(np.linalg.norm(a,axis=2,keepdims=True),1e-6)
        ang=np.degrees(np.arccos(np.clip((nrm(rd,'rough')*nrm(fd,'film')).sum(2),-1,1)))[inner]
        res=dict(hairPixels=int(hair.sum()),inner=int(inner.sum()),angleToFilmDeg=dict(median=round(float(np.median(ang)),2),p90=round(float(np.percentile(ang,90)),2)))
        for nm,d,t in (('rough',rd,'rough'),('film',fd,'film')):
            L=np.asarray(one(d,t,face,'lit').convert('RGB')).astype(float)@np.array([0.2126,0.7152,0.0722])
            hp=L-ndi.uniform_filter(L,15)
            a=np.asarray(one(d,t,face,'normals').convert('RGB')).astype(float)/255*2-1
            nh=a-ndi.uniform_filter(a,(15,15,1))
            res[nm]=dict(levelMean=round(float(L[inner].mean()),1),brightest1In100=round(float(np.percentile(L[inner],99)),1),levelRmsAgainst15PxMean=round(float(np.sqrt((hp[inner]**2).mean())),2),
                         normalRmsAgainst15PxMeanDeg=round(float(np.degrees(np.sqrt((nh[inner]**2).sum(1).mean()))),2))
        out[face]=res
    return out
if __name__=='__main__': print(json.dumps(run(sys.argv[1],sys.argv[2]),indent=0))
