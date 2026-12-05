import json, numpy as np, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
H='/tmp/tripo/hair/b1126/'; N=json.load(open(H+'numbers.json')); V=['under','side','front','seatL','seatR']
LAB=dict(under='behind and below, 35 deg up',side='his left side',front='front',seatL='seat, head 40 deg to his left',seatR='seat, head 40 deg to his right')
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
except Exception: F=FB=ImageFont.load_default()
NOTE=dict(sal=["His head has NO hair shell of its own: his hair is in the skin of the head mesh (part 0), so nothing of his is made unseen here and my piece lies over his own hair.","Frame: his statement of about 1:57 PM (498.95 mm a unit, origin -0.0018, 0.4738, 0.1993). A closest-point fit for the record would turn the piece 4.5 (film) and 3.9 (rough) degrees more.","Scalp for the fit: his skin, points at one place made one; fit as Donnie's, without the two new rules. Seat camera 0.05 m under the eye line: my choice, no figure of his on file."])
W,Hh=340,400; TX=560; counts={}
for man in sys.argv[1:]:
    sh=Image.new('RGB',(5*W+TX+20, 60+2*(2*Hh+44)+10),(255,255,255)); d=ImageDraw.Draw(sh)
    d.text((8,6),"%s: the hair builder's compact piece laid by his fit on the head builder's head file (%s); his head has no shell of its own, nothing made unseen. The hair builder's reading, not the builder's proof."%(man.capitalize(),'639f809d'),fill=(0,0,0),font=FB)
    d.text((8,28),"upper row of each tier: the look (head's own materials; piece with its colour picture, no normal picture; proof lamp, not the game's). lower row: nearest hair surface: body from outside green, body from INSIDE red, rim outside blue, rim INSIDE magenta.",fill=(60,60,60),font=F)
    for ti,t in enumerate(('film','rough')):
        y0=60+ti*(2*Hh+44); k=man+'.'+t; n=N[k]; counts[k]={}
        for vi,v in enumerate(V):
            a=Image.open(H+'r_%s_%s/%s.png'%(man,t,v)).convert('RGB'); f=Image.open(H+'r_%s_%s/%s.faces.png'%(man,t,v)).convert('RGB'); fa=np.asarray(f).astype(int)
            R,G,B=fa[...,0],fa[...,1],fa[...,2]; c=dict(bodyOutside=int(((G>200)&(R<60)&(B<60)).sum()),bodyInside=int(((R>200)&(G<60)&(B<60)).sum()),rimOutside=int(((B>200)&(R<60)&(G<60)).sum()),rimInside=int(((R>200)&(B>200)&(G<60)).sum())); counts[k][v]=c
            sh.paste(a.resize((W,Hh),Image.LANCZOS),(vi*W,y0+20)); sh.paste(f.resize((W,Hh),Image.NEAREST),(vi*W,y0+20+Hh+2))
            d.text((vi*W+4,y0+2),"%s: %s"%(t,LAB[v]),fill=(0,0,0),font=F)
            d.text((vi*W+4,y0+22+2*Hh),"inside seen: body %d px, rim %d px"%(c['bodyInside'],c['rimInside']),fill=(160,0,0),font=F)
        fi=n['fit']; x=5*W+12; lines=["%s %s (MEASURED)"%(man,t),
          "piece: %s points, %s triangles (body %s)"%(format(n['points'],','),format(n['triangles'],','),format(n['body'],',')),
          "edge points laid on the scalp: %d of %d"%(fi['laidOnTheScalp'],fi['edgePoints']),
          "points under the scalp: %d before the fit, %d after"%(fi['pointsUnderTheScalpBefore'],fi['after']),
          "points short of the 1.5 mm gap after: %d"%fi['pointsShortOfTheGapAfter'],
          "triangles turned over by the fit: %d"%fi['trianglesTurnedOverByTheMove'],
          "body triangles whose winding opposes their normals: %d (%.2f mm2)"%(n['bodyTrianglesOpposedToTheirNormals'],n['theirArea_mm2']),
          "points moved by the fit, mm (5th, middle, 95th, most): %s"%', '.join('%.2f'%v for v in fi['moved_mm_5_50_95_most']),
          "",
          "against the builder's skin (%s triangles; his hair is in it), mm (5th, middle, 95th, most):"%format(n['hisSkin']['triangles'],','),
          "my piece before the fit to his skin: %s"%', '.join('%.2f'%v for v in n['myPieceBeforeTheFitToHisSkin_mm_5_50_95_most']),
          "my fitted body points to his skin: %s"%', '.join('%.2f'%v for v in n['myFittedBodyPointsToHisSkin_mm_5_50_95_most']),
          "his skin's points under the piece that stand outside it: %s before, %s after (%s by over 1 mm, most %.1f mm)"%(format(fi['skinPointsUnderThePieceThatStandOutsideItBefore'],','),format(fi['after_'],','),format(fi['byOver1mmAfter'],','),fi['mostOutsideAfter_mm']),
          ""]+NOTE[man]
        yy=y0+20
        for L in lines:
            for wl in (textwrap.wrap(L,74) or ['']):
                d.text((x,yy),wl,fill=(0,0,0),font=FB if L.endswith('(MEASURED)') else F); yy+=18
    sh.save(H+'%s.hair.on_head.jpg'%man,quality=90); print(man,sh.size)
json.dump(counts,open(H+'counts.%s.json'%'_'.join(sys.argv[1:]),'w'),indent=1); print(json.dumps(counts))
