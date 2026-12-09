# SCRATCH B3765 (v): three rows (b29d3963, 94d04519, 3f4e0ac9), film from the seat, ages 56..70 every second.
import os, sys
from PIL import Image, ImageDraw, ImageFont
D='/tmp/k/thirteen/strip'
ROWS=[('v_b29','b29d3963 (laid on the line as a99dd041)'),('v_d','be543c54 = e568d02a + D 2b803ae4 (lean to 27 degrees at the touch) + 989a77a9'),('v_c','4d18d320 = the same + C, a trial, local (his chest turns up to 4 degrees with the lean)')]
AGES=[56,58,60,62,64,66,68,70]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
def make(box,z,out,title):
    w,h=int((box[2]-box[0])*z),int((box[3]-box[1])*z)
    PAD,TOP,LAB=6,30,46
    S=Image.new('RGB',(PAD+len(AGES)*(w+PAD),TOP+len(ROWS)*(h+LAB+PAD)),(255,255,255)); d=ImageDraw.Draw(S)
    d.text((PAD,6),title,fill=(0,0,0),font=font)
    for r,(dn,lab) in enumerate(ROWS):
        y=TOP+r*(h+LAB+PAD)
        for i,a in enumerate(AGES):
            x=PAD+i*(w+PAD); p=f'{D}/{dn}/film.age{a}.png'
            if not os.path.exists(p): continue
            im=Image.open(p).convert('RGB').crop(box).resize((w,h),Image.LANCZOS)
            S.paste(im,(x,y+LAB)); d.text((x,y+26),f'age {a}',fill=(0,0,0),font=font)
        d.text((PAD,y+4),lab,fill=(0,0,0),font=font)
    S.save(out); print(out,S.size)
T="Sal on film from the seat (the page's still \"eyes\", 1280x960), night.later seed 1987, the clippers named for the take-off on tick 601. "
make((660,470,1000,760),1.0,f'{D}/c_strip_hand.png',T+'The same crop of every still, at its own size.')
make((320,60,1120,860),0.42,f'{D}/c_strip_man.png',T+'The same crop at 0.42 of its size.')
