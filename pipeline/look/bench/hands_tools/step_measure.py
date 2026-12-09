# python3 pipeline/look/bench/hands_tools/step_measure.py <row 1..4> <still.png> [...]: the measures reader rq3 gave on sheet m327, by my own code, on a cell cut from a 1360x765 still.
# MEASURED on the m327 stills: it gives rq3's numbers (row 1 step over mean 0.765 with no tile, 0.313 with; rows 3 and 4 greatest over least 2.59 / 1.07 and 2.62 / 1.14). Reads only; no bar.
# rows 1, 2 (down 50, cell 880,360-1330,764): MAIN box: lines' angle, distance, step over mean, share of the strongest
#   wave 2.4-8 px, share of the strongest 2.0-2.4 px wave (the fine pattern), hp over mean.
# rows 3, 4 (eyes, cell 860,650-1085,764): step over mean in UPPER, MID, LOWER; greatest over least.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
row=int(sys.argv[1])
CELL={1:(880,360,1330,764),2:(880,360,1330,764),3:(860,650,1085,764),4:(860,650,1085,764)}[row]
BOX12={'MAIN':(80,175,50,145),'UPPER':(50,113,2,65),'MID':(110,173,100,163),'LOWER':(150,213,180,243)}
BOX34={'MAIN':(30,125,10,105),'UPPER':(40,79,2,41),'MID':(80,119,37,76),'LOWER':(140,179,72,111)}
BOX=BOX12 if row<3 else BOX34
LO=2.4 if row<3 else 2.05
def read(p):
    a=np.asarray(Image.open(p).convert('RGB').crop(CELL)).astype(float)
    return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
def peak(P,fr,lo,hi):
    m=(fr>=1/hi)&(fr<=1/lo); m[:, :]=m
    Q=np.where(m,P,0); k=np.unravel_index(np.argmax(Q),Q.shape); return k
def one(L,b):
    x0,x1,y0,y1=b; box=L[y0:y1+1,x0:x1+1]; hp=(L-ndi.gaussian_filter(L,6))[y0:y1+1,x0:x1+1]
    h,w=hp.shape; win=np.outer(np.hanning(h),np.hanning(w)); N=512
    F=np.fft.fft2(hp*win,(N,N)); P=np.abs(F)**2; fy=np.fft.fftfreq(N)[:,None]; fx=np.fft.fftfreq(N)[None,:]; fr=np.hypot(fx,fy)
    tot=P[fr>1/64].sum()
    def sh(k):
        yy,xx=k; d=np.hypot(((np.arange(N)[:,None]-yy+N//2)%N)-N//2,((np.arange(N)[None,:]-xx+N//2)%N)-N//2)
        return 2*P[d<=3].sum()/tot      # the peak and its mirror
    k=peak(P,fr,LO,8); wx,wy=float(fx[0,k[1]]),float(fy[k[0],0]); f=np.hypot(wx,wy); dist=1/f
    ang=np.degrees(np.arctan2(-wx,wy)); ang=(ang+90)%180-90      # the lines' way, down to the right plus
    kf=peak(P,fr,2.0,2.4)
    # step: crests along the normal, Lum less the mean of Lum half a distance to either side
    nx,ny=wx/f,wy/f; ys,xs=np.mgrid[y0:y1+1,x0:x1+1].astype(float)
    S=lambda d: ndi.map_coordinates(L,[ys+ny*d,xs+nx*d],order=1,mode='nearest')
    c=S(0); crest=(c>S(1))&(c>=S(-1)); st=(c-(S(dist/2)+S(-dist/2))/2)[crest].mean()
    return dict(ang=ang,dist=dist,share=sh(k),fine=sh(kf),fineDist=1/float(fr[kf]),step=st,mean=box.mean(),hp=hp.std()/box.mean())
for p in sys.argv[2:]:
    L=read(p); r={n:one(L,b) for n,b in BOX.items()}
    if row<3:
        m=r['MAIN']; print(f"{p.split('/')[-2]:>14} row {row} MAIN: {m['ang']:+.1f} deg, {m['dist']:.2f} px, step/mean {m['step']/m['mean']:.3f}, share {m['share']:.3f}, fine ({m['fineDist']:.2f} px) share {m['fine']:.3f}, hp/mean {m['hp']:.3f} | fine share U/M/L " + ' '.join(f"{r[n]['fine']:.2f}" for n in ('UPPER','MID','LOWER')) + ' | step/mean U/M/L ' + ' '.join(f"{r[n]['step']/r[n]['mean']:.3f}" for n in ('UPPER','MID','LOWER')))
    else:
        s=[r[n]['step'] for n in ('UPPER','MID','LOWER')]; sm=[r[n]['step']/r[n]['mean'] for n in ('UPPER','MID','LOWER')]
        print(f"{p.split('/')[-2]:>14} row {row} step U/M/L {s[0]:.2f} {s[1]:.2f} {s[2]:.2f} Lum, greatest over least {max(s)/min(s):.2f}; step/mean {sm[0]:.3f} {sm[1]:.3f} {sm[2]:.3f} (g/l {max(sm)/min(sm):.2f}); MAIN step/mean {r['MAIN']['step']/r['MAIN']['mean']:.3f}, {r['MAIN']['ang']:+.1f} deg {r['MAIN']['dist']:.2f} px")
