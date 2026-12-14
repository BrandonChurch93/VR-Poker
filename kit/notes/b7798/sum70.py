# 45.519, 45.520 (B7873 4): a man's fan at rest by the table's stand-in pose, and who is counted as shown it. Writes nothing but its print.
# TAKEN: felt 0.74 m (config/showcase.json l.624, my paper), eyeAboveTableM 0.46, heights against Vince 1.0, 0.95, 0.83, the player's eyes 1.2 m;
# every card of a resting fan at the hold point with its face toward the holder's eyes (the fan's spread and layers left out).
import math
S={'You':((0,0.898),(0,-1)),'Sal':((0,-0.859),(0,1)),'Vince':((-0.859,0),(1,0)),'Donnie':((0.857,0),(-1,0))}
REL={'Vince':1.0,'Donnie':0.95,'Sal':0.83}; FELT=0.74
def eyes(n,sal=None):
    if n=='You': return (0,1.2,0.898)
    y=FELT+0.46*REL[n]
    if n=='Sal' and sal: y=sal
    return (S[n][0][0],y,S[n][0][1])
def hold(n): a,f=S[n]; return (a[0]+f[0]*0.36,FELT+0.2,a[1]+f[1]*0.36)
def unit(v): l=math.sqrt(sum(x*x for x in v)); return tuple(x/l for x in v)
def run(sal=None):
    for h in ('Sal','Vince','Donnie'):
        at=hold(h); e=eyes(h,sal); n=unit(tuple(e[i]-at[i] for i in range(3)))
        up=math.degrees(math.atan2(n[1],math.hypot(n[0],n[2])))
        ds=[]
        for o in ('You','Sal','Vince','Donnie'):
            if o==h: continue
            eo=eyes(o,sal); to=unit(tuple(eo[i]-at[i] for i in range(3))); d=sum(n[i]*to[i] for i in range(3)); ds.append(f"{o} {d:+.3f}{' SHOWN' if d>0.2 else ''}")
        print(f"  {h}: eyes {e[1]:.4f} m, {e[1]-at[1]:.4f} over the hold; fan faces {up:.1f} degrees up; the others: "+", ".join(ds))
print("by the table's heights:"); run()
print("with Sal's eyes at 1.3064 m:"); run(1.3064)
