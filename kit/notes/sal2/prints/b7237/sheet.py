# B7237 / B7223 (6): ONE sheet for the blind readers, by lot. Rough, standing and mended, ticks 1010 and 1090, the cut at drawn size and at three times; one band the same picture twice.
import secrets, json, hashlib, numpy as np, subprocess
from PIL import Image, ImageDraw, ImageFont
src={('standing',1010):'/dev/shm/b7180/R/S.mid2.t1010.rough.png',('standing',1090):'/dev/shm/b7180/R/S.mid3.t1090.rough.png',('mended',1010):'/dev/shm/b7223/R/S.t1010.rough.mended.png',('mended',1090):'/dev/shm/b7223/R/S.t1090.rough.mended.png'}
cut=lambda f: Image.open(f).convert('RGB').crop((574,434,706,557))
pick=lambda seq: seq[secrets.randbelow(len(seq))]
def pair(t):
    o=['standing','mended']
    if secrets.randbelow(2): o.reverse()
    return [(o[0],t),(o[1],t)]
again=pick([1010,1090]); same=(pick(['standing','mended']),pick([1010,1090]))
bands=[('pair',pair(1010)),('pair',pair(1090)),('pair again',pair(again)),('the same picture twice',[same,same])]
order=list(range(4))
for i in range(3,0,-1):
    j=secrets.randbelow(i+1); order[i],order[j]=order[j],order[i]
bands=[bands[i] for i in order]
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
except Exception: font=ImageFont.load_default()
W1,H1=132,123; W3,H3=396,369; G=12; cellw=W1+G+W3; BW=G+cellw+3*G+cellw+G; cap=26; BH=cap+H3+G
S=Image.new('RGB',(BW,BH*4+G),(128,128,128)); d=ImageDraw.Draw(S); key=[]
for n,(kind,cells) in enumerate(bands):
    y=G+n*BH
    for c,(who,t) in enumerate(cells):
        x=G+c*(cellw+3*G); im=cut(src[(who,t)])
        d.text((x,y+3),'Band %d, %s: drawn size, then three times'%(n+1,('left','right')[c]),fill=(255,255,255),font=font)
        S.paste(im,(x,y+cap)); S.paste(im.resize((W3,H3),Image.NEAREST),(x+W1+G,y+cap))
    key.append({'band':n+1,'kind':kind,'tick':cells[0][1],'left':cells[0][0],'right':cells[1][0]})
out='/dev/shm/b7223/M/sheet.b7237.rough.standing-mended.bylot.png'; S.save(out)
sha=hashlib.sha256(open(out,'rb').read()).hexdigest()
# read back: each cell of the saved sheet against its source by the key
B=np.asarray(Image.open(out).convert('RGB')); ok=0
for k in key:
    y=G+(k['band']-1)*BH+cap
    for c,who in enumerate((k['left'],k['right'])):
        x=G+c*(cellw+3*G); a=np.asarray(cut(src[(who,k['tick'])])); ok+=int((B[y:y+H1,x:x+W1]==a).all() and (B[y:y+H3,x+W1+G:x+W1+G+W3]==np.repeat(np.repeat(a,3,0),3,1)).all())
stamp=subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'",shell=True).decode().strip()
txt=['# KEY of the ONE sheet of B7237 / B7223 (6): for the lead alone. In no commit, no pushed paper, no other mail.','','Written %s MT, Dec 12.'%stamp,'','Sheet: %s'%out,'sha256: %s'%sha,'Size: %d x %d px. The cut of each still: x 574..705, y 434..556 (132 x 123 px), at drawn size and at three times (nearest px); nothing drawn into a picture.'%S.size,'The lot: python secrets (the order of the bands, the sides in each band, which tick comes again, which picture stands twice).','']
for k in key: txt.append('- Band %d (%s), rough, tick %d: left = %s, right = %s'%(k['band'],k['kind'],k['tick'],k['left'],k['right']))
txt+=['','standing = the committed rough body (sha256 0b7ed72f...), stills of B7180 (/dev/shm/b7180/R/S.mid2.t1010.rough.png, S.mid3.t1090.rough.png).','mended = the rough body of scratch commit e28135b1 (sha256 bac379b3...), stills of this start (/dev/shm/b7223/R/S.t1010.rough.mended.png, S.t1090.rough.mended.png).','Read back from the saved sheet: %d of 8 cells equal their source px for px at both sizes.'%ok,'One thing a reader could tell the halves by, said here and not on the sheet: the standing stills were drawn after one and two earlier stills on their page, the mended after none and one; px differ inside the cut alone (251 and 272 px).']
open('/dev/shm/b7223/key/KEY.b7237.md','w').write('\n'.join(txt)+'\n')
print('sheet',out,S.size,'sha256',sha,'cells read back',ok,'of 8; key written (not printed)')
