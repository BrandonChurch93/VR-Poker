# The fan's world place tick by tick, read from the strip takes (no draw, no build).
# The fan = the things with heldBy "right" (five cards); place = the mean of their p.
# px = by the take's own head (p, q), upright fov 70 degrees, 2720 x 1530.
import json,math,sys
def rotinv(q,v):
    x,y,z,w=q; x,y,z=-x,-y,-z
    vx,vy,vz=v
    tx=2*(y*vz-z*vy); ty=2*(z*vx-x*vz); tz=2*(x*vy-y*vx)
    return (vx+w*tx+(y*tz-z*ty), vy+w*ty+(z*tx-x*tz), vz+w*tz+(x*ty-y*tx))
F=1530/2/math.tan(math.radians(35))
for tree in ('26d2d379','6114557f'):
  prev=None
  print('TREE',tree)
  for t in range(115,122):
    d=json.load(open(f'/home/user/stills/strip/fanstrip.{tree}.t{t}.take.json'))
    c=[x for x in d['slices']['things'][0][1]['list'] if x.get('heldBy')=='right']
    h=d['slices']['hands'][0][1]; hp=h['head']['p']; hq=h['head']['q']; w=h['right']['wrist']['p']
    p=[sum(x['p'][i] for x in c)/len(c) for i in range(3)]
    def px(p):
        v=rotinv(hq,[p[i]-hp[i] for i in range(3)])
        return (1360+F*v[0]/-v[2], 765-F*v[1]/-v[2], -v[2])
    a=px(p)
    st='' if prev is None else '; step mm (%+.1f, %+.1f, %+.1f) long %.1f; px step (%+.1f, %+.1f); wrist step mm (%+.1f, %+.1f, %+.1f)'%tuple([(p[i]-prev[0][i])*1000 for i in range(3)]+[1000*math.dist(p,prev[0]), a[0]-prev[1][0], a[1]-prev[1][1]]+[(w[i]-prev[2][i])*1000 for i in range(3)])
    print(' t%d cards %d fan p (%.4f, %.4f, %.4f) px (%.1f, %.1f) %.3f m off; head q (%.4f, %.4f, %.4f, %.4f)%s'%(t,len(c),*p,a[0],a[1],a[2],*hq,st))
    prev=(p,a,w)
