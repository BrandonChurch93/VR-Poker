from PIL import Image
import collections
BOX=(1224,500); TW=480
def px(f):
    d=collections.defaultdict(list)
    for l in open(f):
        if l.startswith('  PX\t'):
            a=l.rstrip('\n').split('\t'); d[int(a[1])].append((a[2],float(a[3]),float(a[4]),a[5]))
    return d
def mean(v):
    n=len(v); return tuple(round(sum(c[i] for c in v)/n,1) for i in range(3)) if n else None
for name,probe,png in (('LINE (h19n)','eye.h19n.txt','Q'),('TRIAL (h19f)','eye.h19f.txt','P')):
    P=px(probe); im=Image.open(f'/tmp/gen/wr/fold5/strip/d/donnie_fold_rough_27696_{png}.png').convert('RGB')
    def at(T,x,y):
        i=T-27695; X=int(round(x-BOX[0])); Y=int(round(y-BOX[1]))
        if not (0<=X<TW and 0<=Y<540): return None
        return im.getpixel((i*TW+X,Y))
    print(name,'strip',png)
    for T in (27707,27708,27710):
        beh=sorted({(int(round(x)),int(round(y))) for f,x,y,s in P[T] if s=='behind'})
        off=sorted({(int(round(x)),int(round(y))) for f,x,y,s in P[T] if s=='off'})
        a=[at(T,x,y) for x,y in beh]; a0=[at(27695,x,y) for x,y in beh]
        ok=[(p,q) for p,q in zip(a,a0) if p and q]
        o=[c for c in (at(T,x,y) for x,y in off) if c]; o0=[c for c in (at(27695,x,y) for x,y in off) if c]
        dif=sum(1 for p,q in ok if max(abs(p[i]-q[i]) for i in range(3))>8)
        print(f'  tick {T}: px on which a finger vertex lies BEHIND the bottle: {len(ok)} distinct px; mean R G B there {mean([p for p,q in ok])}; the same px on tick 27695 (no finger there) {mean([q for p,q in ok])}; px differing by more than 8 levels {dif} of {len(ok)}')
        print(f'             px on which a finger vertex lies OFF the bottle: {len(o)}; mean R G B there {mean(o)}; the same px on tick 27695 {mean(o0)}')
