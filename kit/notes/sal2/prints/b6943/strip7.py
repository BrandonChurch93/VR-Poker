# B6943 (3): one strip: night 14, rough, the seat's eye. Cells across = kept whole steps. Four rows: the seat's cut (x 400..860, y 240..680 of 1280 x 960, at 0.75),
# the third trial above the hair trial; then the close cut (x 500..820, y 200..520 of the same stills, pixel for pixel, no scaling), the third above the hair trial.
# Over each cell the head's fall, its step from the whole step before, the face's pitch and the lean BY THE UNIT PRINT of that build (all-digit read), not read in the page.
import re
from PIL import Image, ImageDraw, ImageFont, ImageChops
N=14; ages=[48,52,56,60,64,68,84,88,92]; D='/dev/shm/b6943'
rows=[("third trial ff957454",D+'/T','/dev/shm/b6792/f/l.T3.seed14.txt'),("hair trial 443fbe65",D+'/H','/dev/shm/b6792/f/l.H.seed14.txt')]
font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",14)
def rd(f):
    s={};F={}
    for l in open(f):
        m=re.search(r"S age (-?\d+) tick.*?lean ([\d.-]+) deg.*?the face's pitch ([\d.-]+)",l)
        if m: s[int(m[1])]=(float(m[2]),float(m[3]))
        m=re.search(r"F age (\d+) tick \d+: the fall with all digits (\S+) \| less the whole step before (\S+)",l)
        if m: F[int(m[1])]=(float(m[2]),float(m[3]))
    return s,F
cuts=[("from the seat",(400,240,860,680),0.75),("close",(500,200,820,520),1.0)]
cw=345; band=44; gap=6; hs=[int((b[3]-b[1])*sc) for _,b,sc in cuts]
W=cw*len(ages)+gap*(len(ages)-1); H=30+sum(2*(h+band) for h in hs)
im=Image.new("RGB",(W,H),(24,24,24)); d=ImageDraw.Draw(im)
d.text((6,6),"B6943 (3): night 14, rough, the seat's eye, keys' first tick 29472. Rows 1-2: the seat's cut at 0.75. Rows 3-4: the close cut of the same stills, pixel for pixel. Numbers over each cell: the unit print of that build.",fill=(230,230,230),font=font)
y=30; txt=[]
for cn,box,sc in cuts:
    for t,od,pr in rows:
        s,F=rd(pr)
        for i,a in enumerate(ages):
            x=i*(cw+gap)
            d.text((x+4,y+4),f"{t}  {cn}  age {a:+d}",fill=(255,225,140),font=font)
            d.text((x+4,y+23),f"fall {F[a][0]:.2f} (step {F[a][1]:+.2f})  pitch {s[a][1]:.2f}  lean {s[a][0]:.2f}",fill=(190,190,190),font=font)
            c=Image.open(f"{od}/S.rough.n{N}.age{a}.png").convert("RGB").crop(box)
            if sc!=1.0: c=c.resize((int(c.width*sc),int(c.height*sc)),Image.LANCZOS)
            im.paste(c,(x,y+band))
        y+=int((box[3]-box[1])*sc)+band
out=D+'/p/strip.b6943.n14.third-above.hair-below.seat-and-close.png'; im.save(out,optimize=True)
def cmpd(p,q):
    a=Image.open(p).convert("RGB"); b=Image.open(q).convert("RGB"); g=ImageChops.difference(a,b).convert("L"); h=g.histogram(); n=a.width*a.height
    return sum(i*v for i,v in enumerate(h))/n, sum(h[9:]), g.getbbox()
txt.append("B6943 (3), the strip: night 14, rough, the seat's eye, first tick 29472, every tick drawn in order to +92; whole steps +48..+68 and +84..+92 kept.")
txt.append("Rows 1 and 3: third trial ff957454 (dir T). Rows 2 and 4: hair trial 443fbe65 (dir H). One page at a time. %s %s"%(out.split('/')[-1],im.size))
txt.append("MEASURED (PIL ImageChops.difference of whole stills, 1280 x 960; px over 8 = pixels whose grey difference is over 8 of 255; box = the bounds of any difference):")
txt.append("The hair trial beside the third trial:")
for a in ages: m,n,b=cmpd(f"{D}/T/S.rough.n{N}.age{a}.png",f"{D}/H/S.rough.n{N}.age{a}.png"); txt.append(f"  age {a:+d}: mean abs diff {m:.3f} of 255, px over 8: {n}, box {b}")
txt.append("The third trial's page of now beside its page of 10:05 PM (dir b6765/s3b), ages it kept:")
for a in (48,52,56,60,64,68): m,n,b=cmpd(f"{D}/T/S.rough.n{N}.age{a}.png",f"/dev/shm/b6765/s3b/S.rough.n{N}.age{a}.png"); txt.append(f"  age {a:+d}: mean abs diff {m:.3f} of 255, px over 8: {n}, box {b}")
txt.append("The hair trial beside C's page of 10:12 PM (dir b6765/s5), ages it kept:")
for a in (48,52,56,60,64,68): m,n,b=cmpd(f"{D}/H/S.rough.n{N}.age{a}.png",f"/dev/shm/b6765/s5/S.rough.n{N}.age{a}.png"); txt.append(f"  age {a:+d}: mean abs diff {m:.3f} of 255, px over 8: {n}, box {b}")
txt.append("Unit print over each cell (fall, its step from the whole step before, the face's pitch, the lean), third | hair trial:")
st,Ft=rd(rows[0][2]); sh,Fh=rd(rows[1][2])
for a in ages: txt.append(f"  age {a:+d}: fall {Ft[a][0]:.4f} (step {Ft[a][1]:+.4f}) pitch {st[a][1]:.2f} lean {st[a][0]:.2f} | fall {Fh[a][0]:.4f} (step {Fh[a][1]:+.4f}) pitch {sh[a][1]:.2f} lean {sh[a][0]:.2f}")
open(D+'/p/strip.b6943.txt','w').write('\n'.join(txt)+'\n'); print('\n'.join(txt))
