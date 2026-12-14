# B7851 5: the sheet once more. T from the COPY /tmp/b7832.T.png (never the file in references/approved); the build is today's still
# /tmp/b7838/top.today.png (view table.top, film, Dec 14, tree 07307998, seed 1987, hand.before-draw, frame 33; sha256 9a8019ed...).
# Scales: T 0.570 pixels a mm (its bar, sum45); the still 765 / (3.2 tan 24 deg) = 536.9 pixels a metre on the felt, the picture's middle over the table's
# middle (layout.ts l.434 to l.444 VIEW_FROM_ABOVE: 3.2 m over the felt, 48 degrees, up = -z). Both brought to 2 pixels a mm.
# Boxes 134 by 63 mm. T: at the middles layout.ts reads from T (l.208, l.269, l.288, l.302), turned as my fit (sum45). The still: at the lay's spots (layout.ts is one file on 07307998 and 8f1ae744).
import math,sys
from PIL import Image,ImageDraw,ImageFont
OUT=sys.argv[1]; S=2.0; W,H=300,240
T=Image.open('/tmp/b7832.T.png').convert('RGB'); B=Image.open('/tmp/b7838/top.today.png').convert('RGB')
sT=0.570; sB=765/(3.2*math.tan(math.radians(24)))/1000
f=lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
SEATS=[('Sal (the boss)',((635.5,619,0.0),(661.5,654,-11.9)),((-0.276,-0.323,0),(-0.23,-0.26,14)),125,77),
       ('the left seat',((568.5,815,90.2),(594,850,78.0)),((-0.395,0.026,90),(-0.35,0.088,105)),1735,1759),
       ('the right seat',((983,804.5,90.1),(1008.5,840,78.0)),((0.343,0.007,90),(0.388,0.07,104)),1686,1711),
       ('the player',((608,977.5,0.0),(633,1012.5,-11.8)),((-0.32,0.298,0),(-0.27,0.344,15)),146,959)]
def crop(im,cx,cy,s):
    hw,hh=W/2*s,H/2*s; return im.crop((round(cx-hw),round(cy-hh),round(cx+hw),round(cy+hh))).resize((int(W*S),int(H*S)),Image.LANCZOS)
def box(d,x,y,adeg,col):
    a=math.radians(adeg); ux,uy=math.cos(a),math.sin(a); vx,vy=-uy,ux; L,Wd=134*S/2,63*S/2
    P=[(x+sx*L*ux+sy*Wd*vx,y+sx*L*uy+sy*Wd*vy) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]; d.line(P+[P[0]],fill=col,width=3)
pad=24; top=120; rowh=int(H*S)+64; cw=int(W*S)
sheet=Image.new('RGB',(pad*3+cw*2,top+rowh*4+40),(245,245,245)); d=ImageDraw.Draw(sheet)
d.text((pad,14),"The four seats' two piles from above, at one scale (2 pixels a mm; each window 300 by 240 mm).",fill=(0,0,0),font=f(20))
d.text((pad,44),"Left: T, a copy. Right: today's tree, 07307998, film (the still from above, Dec 14, seed 1987, hand.before-draw).",fill=(0,0,0),font=f(18))
d.text((pad,70),"Outlines: the two boxes of 134 by 63 mm. On T as T draws them; on the still at the lay's two spots of 07307998.",fill=(0,0,0),font=f(18))
d.text((pad,96),"First pile blue, second pile magenta. The still is drawn by the tree as it stands; nothing in it is placed for this sheet.",fill=(0,0,0),font=f(18))
for r,(name,tp,wp,aT,aB) in enumerate(SEATS):
    y0=top+r*rowh
    cx=(tp[0][0]+tp[1][0])/2; cy=(tp[0][1]+tp[1][1])/2; a=crop(T,cx,cy,sT); da=ImageDraw.Draw(a)
    for (x,y,ang),col in zip(tp,((0,80,255),(255,0,200))): box(da,(x-cx)/sT*S+cw/2,(y-cy)/sT*S+H*S/2,ang,col)
    mx=(wp[0][0]+wp[1][0])/2; mz=(wp[0][1]+wp[1][1])/2; b=crop(B,1360+mx*1000*sB,765+mz*1000*sB,sB); db=ImageDraw.Draw(b)
    for (x,z,yaw),col in zip(wp,((0,80,255),(255,0,200))): box(db,(x-mx)*1000*S+cw/2,(z-mz)*1000*S+H*S/2,-yaw,col)
    sheet.paste(a,(pad,y0)); sheet.paste(b,(pad*2+cw,y0))
    d.text((pad,y0+int(H*S)+6),f"{name}, T: common area of the two boxes {aT:,} mm2",fill=(0,0,0),font=f(18))
    d.text((pad*2+cw,y0+int(H*S)+6),f"{name}, the still: common area of the lay's boxes {aB:,} mm2",fill=(0,0,0),font=f(18))
sheet.save(OUT,quality=88); print(sheet.size)
