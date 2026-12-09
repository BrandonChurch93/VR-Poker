import numpy as np, sys
from PIL import Image
def rd(d,t,face='laughPeakHeadBack'):
    lit=np.asarray(Image.open(f'{d}/{t}.{face}.seat3x.lit.png').convert('RGB')).astype(float); pa=np.asarray(Image.open(f'{d}/{t}.{face}.seat3x.parts.png').convert('RGB'))[:,:,0]
    P=np.asarray(Image.open(f'{d}/{t}.{face}.seat3x.parts.png').convert('RGB')).astype(int); sk=np.asarray(Image.open(f'{d}/{t}.{face}.seat3x.skin.png').convert('RGB'))[:,:,0]>128
    grey=(abs(P[:,:,0]-P[:,:,1])<=1)&(abs(P[:,:,1]-P[:,:,2])<=1)&(P[:,:,0]%20==0)
    return lit,np.where(sk&grey,P[:,:,0]//20-1,-1)
def lum(c): return 0.2126*c[...,0]+0.7152*c[...,1]+0.0722*c[...,2]
def stats(d,t,face='laughPeakHeadBack'):
    lit,pa=rd(d,t,face); L=lum(lit); out={}
    for nm,ps in (('upper',(1,)),('lower',(2,)),('both',(1,2))):
        m=np.isin(pa,ps); 
        if m.sum()==0: out[nm]=None; continue
        v=L[m]; top=v[v>=np.percentile(v,95)]
        out[nm]=dict(px=int(m.sum()),mean=round(float(v.mean()),1),p50=round(float(np.median(v)),1),p95=round(float(np.percentile(v,95)),1),top5mean=round(float(top.mean()),1),p5=round(float(np.percentile(v,5)),1),rgbmean=[round(float(x),1) for x in lit[m].mean(0)])
    return out
if __name__=='__main__':
    for d,t in zip(sys.argv[1::2],sys.argv[2::2]):
        for k,v in stats(d,t).items(): print(t,k,v)
