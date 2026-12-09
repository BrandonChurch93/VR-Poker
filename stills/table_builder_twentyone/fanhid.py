# Is the line's fan hidden by the head from the seat at ticks 119..121? A read of the strip takes and stills; no draw, no build.
# For each card held by the right hand: its middle and its four corners (63.5 x 88.9 mm is NOT assumed: the corners are left out; middles only),
# cast to px by the take's own head (upright fov 70 degrees, 2720x1530), and the still's px there: R,G,B, and whether it is skin (R-G >= 55 and R >= 150)
# or dark (lum < 60), the reader rq3's own rules for the head.
import json,math
from PIL import Image
def rotinv(q,v):
    x,y,z,w=q; x,y,z=-x,-y,-z
    vx,vy,vz=v
    tx=2*(y*vz-z*vy); ty=2*(z*vx-x*vz); tz=2*(x*vy-y*vx)
    return (vx+w*tx+(y*tz-z*ty), vy+w*ty+(z*tx-x*tz), vz+w*tz+(x*ty-y*tx))
F=1530/2/math.tan(math.radians(35))
for tree in ('26d2d379','6114557f'):
  for t in (119,120,121):
    d=json.load(open(f'/home/user/stills/strip/fanstrip.{tree}.t{t}.take.json'))
    im=Image.open(f'/home/user/stills/strip/fanstrip.{tree}.t{t}.film.png').convert('RGB')
    c=[x for x in d['slices']['things'][0][1]['list'] if x.get('heldBy')=='right']
    h=d['slices']['hands'][0][1]; hp=h['head']['p']; hq=h['head']['q']
    men=d['slices']['men'][0][1]
    out=[]
    for x in c:
        v=rotinv(hq,[x['p'][i]-hp[i] for i in range(3)])
        px,py=1360+F*v[0]/-v[2], 765-F*v[1]/-v[2]
        r,g,b=im.getpixel((round(px),round(py))); lum=0.2126*r+0.7152*g+0.0722*b
        kind='skin' if (r-g>=55 and r>=150) else ('dark' if lum<60 else 'other')
        out.append(f"{x['id']} px ({px:.1f}, {py:.1f}) cell ({px-1000:.1f}, {py-640:.1f}) {math.dist(x['p'],hp)*1000:.0f} mm from the eye: still ({r},{g},{b}) {kind}")
    print(f"{tree} t{t}:"); [print('   '+o) for o in out]
