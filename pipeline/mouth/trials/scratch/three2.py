# three2.py plain.png painted.png : the opening is the mouth's piece as seen (its points painted magenta in the second
# still, the same pose and view), holes filled. On the plain still inside it: the upper and the lower strip of teeth
# (g/r > 0.78 and Y > 80) by width over the opening's width, and the share of the opening darker than 20 of 255.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
W=np.array([0.2126,0.7152,0.0722])
def strips(l,gr,opening):
    teeth=(gr>0.78)&(l>80)&opening
    lab,n=ndimage.label(teeth); sizes=ndimage.sum(teeth,lab,range(1,n+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>=12])
    ys,xs=np.nonzero(opening); ow=xs.max()-xs.min()+1; oh=ys.max()-ys.min()+1
    # upper and lower: split at the widest dark row gap between the teeth's rows
    rows=keep.sum(1); ty=np.nonzero(rows)[0]; 
    gaps=[(ty[i+1]-ty[i],ty[i]) for i in range(len(ty)-1) if ty[i+1]-ty[i]>1]
    cut=(max(gaps)[1]+max(gaps)[0]/2) if gaps else (ty.min()+ty.max())/2
    up=keep.copy(); up[int(cut)+1:]=False; lo=keep.copy(); lo[:int(cut)+1]=False
    wd=lambda m:(np.nonzero(m.any(0))[0].max()-np.nonzero(m.any(0))[0].min()+1) if m.any() else 0
    o=l[opening]
    return dict(openingPx=int(opening.sum()),openingWidthPx=int(ow),openingHeightPx=int(oh),upperStripWidth=round(wd(up)/ow,3),lowerStripWidth=round(wd(lo)/ow,3),
                darkerThan20Share=round(float((o<20).mean()),3),darkerThan40Share=round(float((o<40).mean()),3),teethShare=round(float(keep.sum()/opening.sum()),3),
                meanColourOfTheRestSrgb=[int(v) for v in np.round(np.median(RGB[opening&~keep],0))])
if __name__=='__main__':
    a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); RGB=a
    if sys.argv[2]=='F3':
        x0,y0,x1,y1=[int(v) for v in sys.argv[3].split(',')]
        sub=a[y0:y1,x0:x1]; RGB=sub; l=sub@W; gr=sub[...,1]/np.maximum(sub[...,0],1)
        # the sheet's opening: teeth, and what is redder and darker than the lips (Y under 95) joined to them
        teeth=(gr>0.78)&(l>80); inside=teeth|(l<95)
        lab,n=ndimage.label(inside); ids=np.unique(lab[teeth]); ids=ids[ids>0]
        big=max(ids,key=lambda i:(lab==i).sum()); opening=ndimage.binary_fill_holes(lab==big)
        Image.fromarray((opening*255).astype(np.uint8)).save('/tmp/mi/out/f3mask.png')
    else:
        p=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); r,g,b=p[...,0],p[...,1],p[...,2]
        m=(r>g+50)&(b>g+50); lab,n=ndimage.label(m); sizes=ndimage.sum(m,lab,range(1,n+1)); opening=ndimage.binary_fill_holes(lab==(1+int(np.argmax(sizes))))
        opening=ndimage.binary_closing(opening,iterations=2)|opening; opening=ndimage.binary_fill_holes(opening)
        l=a@W; gr=a[...,1]/np.maximum(a[...,0],1)
    print(sys.argv[1].split('/')[-1], strips(l,gr,opening))
