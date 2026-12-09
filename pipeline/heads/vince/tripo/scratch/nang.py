import sys, json, numpy as np
from PIL import Image
def load(d,t,face):
    n=np.asarray(Image.open(f'{d}/{t}.{face}.seat3x.normals.png').convert('RGB')).astype(float)/255*2-1
    n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-6)
    s=np.asarray(Image.open(f'{d}/{t}.{face}.seat3x.skin.png').convert('L'))>127
    return n,s
def run(rd,fd,box=None):
    out={}
    for face in ('rest','laughPeakHeadBack'):
        a,sa=load(rd,'rough',face); b,sb=load(fd,'film',face)
        m=sa&sb
        if box: 
            k=np.zeros_like(m); x0,y0,x1,y1=box; k[y0:y1,x0:x1]=True; m&=k
        ang=np.degrees(np.arccos(np.clip((a*b).sum(2),-1,1)))[m]
        out[face]=dict(pixels=int(m.sum()),roughSkin=int(sa.sum()),filmSkin=int(sb.sum()),median=round(float(np.median(ang)),2),mean=round(float(ang.mean()),2),p90=round(float(np.percentile(ang,90)),2),p99=round(float(np.percentile(ang,99)),2))
    return out
if __name__=='__main__':
    box=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else None
    print(json.dumps(run(sys.argv[1],sys.argv[2],box)))
