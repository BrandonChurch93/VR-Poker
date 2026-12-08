import sys, numpy as np
from PIL import Image
def read(litp, paintp):
    L=np.asarray(Image.open(litp).convert('RGB')).astype(float); M=np.asarray(Image.open(paintp).convert('RGB')).astype(int)
    lum=0.2126*L[...,0]+0.7152*L[...,1]+0.0722*L[...,2]; rr,g,b=M[...,0],M[...,1],M[...,2]; tint=(b-rr>16)&(b-g>8); green=(g-rr>40)&(g-b>60); out={}
    for th in (10,15,20,30,40):
        tall=[]
        for x in range(520,720):
            gy=np.nonzero(green[520:640,x])[0]; ty=np.nonzero(tint[520:640,x])[0]
            if len(gy) and len(ty) and ty.max()>gy.max(): tall.append(int((lum[520+gy.max()+1:520+ty.max()+1,x]<th).sum()))
        out[th]=(max(tall), int(np.sum(np.array(tall)>=2)), len(tall))
    return out
if __name__=='__main__':
    for a in sys.argv[1:]:
        lit,paint,t=a.split(','); print(lit,t,' '.join('Lum<%d: tallest %d px, %d of %d columns 2 px or more;'%(th,*v) for th,v in read('/tmp/vh/fl/%s/vince_%s_cam_laugh.png'%(lit,t),'/tmp/vh/fl/%s/vince_%s_cam_laugh.png'%(paint,t)).items()))
