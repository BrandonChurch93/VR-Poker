# B6765 (3)/(4): a strip: one night, rough, the seat's eye; cells across = drawn whole steps (ages by argv); the third trial above, the trial named by argv below;
# each cell a plain cut of the seat's still (x 400..860, y 240..680 of 1280 x 960) at 0.75; over each cell the head's fall and the face's pitch BY THE UNIT PRINT
# of that build and night (not read in the page).
import re, sys
from PIL import Image, ImageDraw, ImageFont
night=int(sys.argv[1]); tag=sys.argv[2]; lower=sys.argv[3]; ldir=sys.argv[4]; lprint=sys.argv[5]; uprint=sys.argv[6]; ages=[int(x) for x in sys.argv[7].split(',')]; out=sys.argv[8]; label=sys.argv[9]
box=(400,240,860,680); sc=0.75; cw,ch,band=int(460*sc),int(440*sc),44
try: font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",14)
except Exception: font=ImageFont.load_default()
def rd(f):
    o={}
    for l in open(f):
        m=re.search(r"S age (-?\d+) tick.*?lean ([\d.-]+) deg.*?the head's fall ([\d.-]+) \(step [\d.-]+\), the face's pitch ([\d.-]+)",l)
        if m: o[int(m[1])]=(float(m[2]),float(m[3]),float(m[4]))
    return o
rows=[("third trial ff957454","/dev/shm/b6765/s3" if len(sys.argv)<11 else sys.argv[10],rd(uprint)),(lower,ldir,rd(lprint))]
W=cw*len(ages)+6*(len(ages)-1); H=len(rows)*(ch+band)+30
im=Image.new("RGB",(W,H),(24,24,24)); d=ImageDraw.Draw(im)
d.text((6,6),label,fill=(230,230,230),font=font)
for r,(t,od,u) in enumerate(rows):
    for i,a in enumerate(ages):
        x=i*(cw+6); y=30+r*(ch+band); v=u.get(a)
        d.text((x+4,y+4),f"{t}  age {a:+d}",fill=(255,225,140),font=font)
        d.text((x+4,y+23),f"fall {v[1]:.2f}  pitch {v[2]:.2f}  lean {v[0]:.2f}" if v else "unit print: none",fill=(190,190,190),font=font)
        cut=Image.open(f"{od}/S.rough.n{night}.age{a}.png").convert("RGB").crop(box).resize((cw,ch),Image.LANCZOS); im.paste(cut,(x,y+band))
im.save(out,optimize=True); print(out,im.size)
