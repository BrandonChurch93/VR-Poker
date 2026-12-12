# B7237: film at tick 1090: the pale px of the cut given to a part by the flat still of the same pose. Reads only.
import json, numpy as np, sys
from PIL import Image
sys.path.insert(0,'/dev/shm/b7223')
R='/dev/shm/b7223/R/'
rd=lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
PAL={'sal_jacket':(248,32,216),'sal_waistcoat':(240,216,100),'head':(248,24,16),'sal_shirt':(152,216,88),'sal_tie':(8,4,216),'other':(48,48,48),'sal_body(skin)':(160,216,216),'cigar':(232,216,216),'sal_other':(152,0,216)}
N=list(PAL); NN=N+['edge px (mixed, farther than 40 of 255 from every part)']
def parts(fl):
    d=np.stack([np.abs(fl-np.array(PAL[n])).max(2) for n in N],2); a=d.argmin(2); a[d.min(2)>40]=len(N); return a, d.min(2)
cut=(slice(434,557),slice(574,706))
lit=rd(R+'S.t1090.film.lit.png'); fl=rd(R+'S.t1090.film.flat.png'); t1010=rd('/dev/shm/b7190/R/S.t1010.film.png')
pale=lambda a:(a[:,:,0]>=200)&(a[:,:,1]>=150)&(a[:,:,2]>=110)
p,dm=parts(fl[cut]); P90=pale(lit)[cut]; P10=pale(t1010)[cut]
by=lambda m:{NN[i]:int((m&(p==i)).sum()) for i in range(len(NN)) if (m&(p==i)).sum()}
print('K7237 FILM the cut by part (flat still, as drawn after the page\'s own grade; nearest of the ten):',by(np.ones_like(P90)),'; px farther than 40 of 255 from every part\'s colour (edges):',int((dm>40).sum()))
print('K7237 FILM pale px in the cut at tick 1090: %d; by part: %s; of them at an edge px (farther than 40): %d'%(P90.sum(),by(P90),(P90&(dm>40)).sum()))
print('K7237 FILM pale px in the cut at tick 1010 (B7190\'s still): %d'%P10.sum())
from importlib.machinery import SourceFileLoader
src=open('/dev/shm/b7210/patch2.py').read().split('def read')[0]; ns={}; exec(src,ns); wing=ns['wing']
K=[k for k in json.load(open(R+'page.film.json'))['kept'] if k['tick']==1090][0]
tot=np.zeros_like(P90)
for (x,y),s,nm in zip([q['px'] for q in K['pts']],(1,-1),("picture's right","picture's left")):
    m=wing(P90,(int(round(y))-15-434,int(round(x))+8*s-574)); tot|=m
    print('K7237 FILM pale px joined to the %s wing at tick 1090: %d; by part: %s; edge px %d'%(nm,m.sum(),by(m),(m&(dm>40)).sum()))
    cols=np.flatnonzero(m.any(axis=0)); top=np.array([np.argmax(m[:,c]) for c in cols]); sm=np.array([np.median(top[max(0,i-7):i+8]) for i in range(len(top))])
    sp=np.zeros_like(m)
    for c,t,s_ in zip(cols,top,sm):
        n=int(max(0,np.floor(s_-t-1)));  sp[t:t+n,c]=m[t:t+n,c]
    print('   px standing over its smoothed upper edge by more than 1 px (B7210\'s second rule): %d; by part: %s'%(sp.sum(),by(sp)))
print('K7237 FILM pale px joined to neither wing: %d; by part: %s'%((P90&~tot).sum(),by(P90&~tot)))
new=P90&~P10
for nm,sl in (("picture's left (columns 0..64)",slice(0,65)),("picture's right (columns 65..131)",slice(65,132))):
    m=np.zeros_like(new); m[:,sl]=new[:,sl]; print('K7237 FILM px pale at 1090 and not pale at 1010, %s: %d; by part: %s'%(nm,m.sum(),by(m)))
gone=P10&~P90; print('K7237 FILM px pale at 1010 and not at 1090: %d; by part at 1090: %s'%(gone.sum(),by(gone)))
# the picture for my eye: lit | flat | pale by part, the cut at 5 times
C=np.zeros(P90.shape+(3,),np.uint8); C[:]=(30,30,30)
for i,n in enumerate(N): C[P90&(p==i)]=PAL[n]
C[P90&(p==len(N))]=(255,255,255)
row=np.concatenate([lit[cut].astype(np.uint8),fl[cut].astype(np.uint8),C],1); Image.fromarray(row).resize((row.shape[1]*5,row.shape[0]*5),Image.NEAREST).save('/dev/shm/b7223/f/eye.film.png')
