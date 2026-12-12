# B7015 (2): one strip, night 26, rough, the seat's eye. Six cells across: ages -1, +4, +12, +52, +76, +100. Four rows: the seat's cut (env SEAT) of the third trial above the tree at rest,
# then the close cut at the collar (env CLOSE, pixel for pixel) of the third above the tree at rest. Over each cell its collar weight as read on the page and by the unit read.
import re, os, json
from PIL import Image, ImageDraw, ImageFont, ImageChops
N=26; ages=[-1,4,12,52,76,100]; D='/dev/shm/b7015'
CLOSE=tuple(int(x) for x in os.environ.get('CLOSE','520,340,840,660').split(',')); SEAT=tuple(int(x) for x in os.environ.get('SEAT','400,240,860,680').split(','))
rows=[("third trial ff957454",D+'/T','/dev/shm/b7004/f/l.T3.seed26.txt'),("tree at rest ff16c96a",D+'/R',D+'/f/l.R.seed26.txt')]
font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",14)
def unit(f):
    u={}
    for l in open(f):
        m=re.search(r"C age (-?\d+) tick \d+: the collar's weight ([\d.]+) .*?from the chest (\S+) \| to the room (\S+)",l)
        if m: u[int(m[1])]=(float(m[2]),float(m[3]),float(m[4]))
        m=re.search(r"CSUM.*at age -1 ([\d.]+)",l)
        if m and -1 not in u: u[-1]=(float(m[1]),None,None)
    return u
def page(od):
    p={}
    for l in open(od+'/draw.log'):
        m=re.search(r"W rough night 26: age (-?\d+) tick (\d+): the collar's weight on the page (\S+) \(meshes (\d+)\) \| action \"([^\"]*)\" since (\d+)",l)
        if m: p[int(m[1])]=(float(m[3]),int(m[2]),int(m[4]),m[5],int(m[6]))
    return p
cuts=[("from the seat",SEAT,0.75),("close",CLOSE,1.0)]
cw=345; band=44; gap=6
W=cw*len(ages)+gap*(len(ages)-1); H=30+sum(2*(int((b[3]-b[1])*sc)+band) for _,b,sc in cuts)
im=Image.new("RGB",(W,H),(24,24,24)); d=ImageDraw.Draw(im)
d.text((6,6),f"B7015 (2): night 26, rough, the seat's eye, keys' first tick 26124. Rows 1-2: the seat's cut x {SEAT[0]}..{SEAT[2]}, y {SEAT[1]}..{SEAT[3]} at 0.75. Rows 3-4: the close cut x {CLOSE[0]}..{CLOSE[2]}, y {CLOSE[1]}..{CLOSE[3]}, pixel for pixel. Third above, tree at rest below.",fill=(255,255,255),font=font)
y=30
for cn,box,sc in cuts:
    for t,od,pr in rows:
        u=unit(pr); p=page(od)
        for i,a in enumerate(ages):
            x=i*(cw+gap)
            d.text((x+4,y+4),f"{t}  {cn}  age {a:+d}",fill=(255,225,140),font=font)
            uu=u.get(a); d.text((x+4,y+23),f"collar weight: page {p[a][0]:.2f}  unit read {uu[0]:.2f}" if uu else f"collar weight: page {p[a][0]:.2f}",fill=(190,190,190),font=font)
            c=Image.open(f"{od}/S.rough.n{N}.age{a}.png").convert("RGB").crop(box)
            if sc!=1.0: c=c.resize((int(c.width*sc),int(c.height*sc)),Image.LANCZOS)
            im.paste(c,(x,y+band))
        y+=int((box[3]-box[1])*sc)+band
out=D+'/p/strip.b7015.n26.third-above.rest-below.seat-and-close.png'; im.save(out,optimize=True)
def cmpd(a,b):
    g=ImageChops.difference(a,b).convert("L"); h=g.histogram(); return sum(h[9:]), g.getbbox()
txt=[f"B7015 (2), the strip: night 26, rough, the seat's eye, first tick 26124, every tick drawn in order from 13 before to +100; ages {ages} kept. Seat cut {SEAT}, close cut {CLOSE}. {out.split('/')[-1]} {im.size} {os.path.getsize(out)} bytes",
     "Rows 1 and 3: third trial ff957454 (dir T, keysend.ts of 7ed25e2f laid for the page). Rows 2 and 4: the tree at rest ff16c96a (dir R, nothing laid). One page at a time.",
     "The collar's weight (collarYield), MEASURED on the page at each kept still (draw7.mjs, lines W) and by the unit read (B7004's for the third, B7015 (1)'s for the rest):"]
for t,od,pr in rows:
    u=unit(pr); p=page(od)
    for a in ages: txt.append(f"  {t}, age {a:+d}: page {p[a][0]:.4f} (page's tick {p[a][1]}, meshes {p[a][2]}, action \"{p[a][3]}\" since {p[a][4]}) | unit read {u[a][0]:.4f}" + (f", the head's pitch from the chest {u[a][1]:.1f}, to the room {u[a][2]:.1f}" if u[a][1] is not None else ""))
txt.append("MEASURED (PIL ImageChops.difference; px over 8 = pixels whose grey difference is over 8 of 255; box = the bounds of any difference), the third against the tree at rest:")
for a in ages:
    A=Image.open(f"{D}/T/S.rough.n{N}.age{a}.png").convert("RGB"); B=Image.open(f"{D}/R/S.rough.n{N}.age{a}.png").convert("RGB")
    n,b=cmpd(A,B); nc,bc=cmpd(A.crop(CLOSE),B.crop(CLOSE)); txt.append(f"  age {a:+d}: whole still px over 8: {n}, box {b} | in the close cut: {nc}, box (of the cut) {bc}")
open(D+'/p/strip.b7015.txt','w').write('\n'.join(txt)+'\n'); print('\n'.join(txt))
