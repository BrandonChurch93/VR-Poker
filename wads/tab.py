import math
S={}; H={}; G={}
for l in open('/tmp/gen/wr/wads/out.txt'):
    a=l.rstrip('\n').split('\t')
    if a[0]=='S': S[(a[2],int(a[1]))]=dict(part=a[3],where=a[5],p=tuple(map(float,a[6:9])),q=tuple(map(float,a[9].split())))
    if a[0]=='H': H[int(a[1])]=tuple(map(float,a[2:5]))
    if a[0]=='G': G[(a[2],int(a[1]))]=tuple(map(float,a[6:9]))
def yaw(q): return math.degrees(2*math.atan2(q[1],q[3]))
def wrap(d):
    while d>180: d-=360
    while d<-180: d+=360
    return d
for id_ in ('stack.Vince.14','stack.Donnie.14'):
    print('==',id_,'(drawn place by src/scenes/table/onmove.ts drawnOnMove, else the world\'s): tick, part, step mm onto the tick, turn about the upright deg, turn onto the tick deg, height over the felt mm (felt 743.0)')
    for t in range(3557,3609):
        a=S[(id_,t)]; b=S[(id_,t-1)]
        d=math.dist(a['p'],b['p']); 
        if d<1e-6 and abs(wrap(yaw(a['q'])-yaw(b['q'])))<1e-6 and not (3566<=t<=3596): continue
        print(f"  {t} {a['part']:5s} {d:7.2f}  {yaw(a['q']):8.2f} {wrap(yaw(a['q'])-yaw(b['q'])):+7.2f}  {a['p'][1]-743.0:6.2f}   wrist step {math.dist(H[t],H[t-1]):6.2f}" if id_=='stack.Vince.14' else f"  {t} {a['part']:5s} {d:7.2f}  {yaw(a['q']):8.2f} {wrap(yaw(a['q'])-yaw(b['q'])):+7.2f}  {a['p'][1]-743.0:6.2f}")
    print('  by the strip\'s tiles (ticks 3572, 3576, ... 3600): step mm and turn deg onto each:')
    for t in range(3576,3604,4):
        a=S[(id_,t)]; b=S[(id_,t-4)]
        print(f"    {t-4}->{t}: {math.dist(a['p'],b['p']):.1f} mm, {wrap(yaw(a['q'])-yaw(b['q'])):+.1f} deg, part at {t}: {a['part']}")
# the wad and Vince's glass
g=G[('glass.Vince',3572)]; R=0.039*1000; print('== glass.Vince drawn at',g,'(the kind: 78 mm across, 85 mm high; its place is its middle: foot',g[1]-42.5,'top',g[1]+42.5,'); the wad: 134 x 6 x 63 mm')
for t in range(3564,3581):
    a=S[('stack.Vince.14',t)]; y=math.radians(yaw(a['q'])); c,s=math.cos(y),math.sin(y)
    best=None
    for i in range(0,41):
        for j in range(0,21):
            lx=(-67+i*134/40); lz=(-31.5+j*63/20)
            wx=a['p'][0]+c*lx+s*lz; wz=a['p'][2]-s*lx+c*lz
            d=math.hypot(wx-g[0],wz-g[2])
            if best is None or d<best: best=d
    print(f"  {t} {a['part']:5s} wad's middle to the glass's axis {math.hypot(a['p'][0]-g[0],a['p'][2]-g[2]):6.1f} mm; its nearest point (flat, by its turn about the upright) {best:6.1f} mm from the axis = {best-R:+6.1f} mm from the glass's wall; wad's height {a['p'][1]:.1f} (glass {g[1]-42.5:.1f} to {g[1]+42.5:.1f})")
