# B6971 (2): one sheet by lot for the blind readers, by python from stills already drawn (no start, no page).
# Two builds' stills of two nights lie in dirs named by env (SRC_A_21, SRC_B_21, SRC_A_14, SRC_B_14); which build is A and which B is not written here.
# Every lot is drawn from the machine's own dice (secrets); the key is written to env KEYFILE alone, which is in no commit.
# In the picture: no name, no hash, no number, no letter. A cell is the close cut of a still (x 500..820, y 200..520 of 1280 x 960, pixel for pixel).
# A side is one build's nine whole steps in three lines of three, read as a page: left to right, top to bottom, the earliest top left.
# A row is two sides, left and right, a grey bar between. Rows 1 and 2: the two nights, their order by lot, the sides by lot row by row.
# Rows 3 and 4, their order by lot: one row with the same strip twice (night and build by lot); one earlier row (1 or 2 by lot) again with its sides changed.
import os, secrets
from PIL import Image
E_=os.environ; BOX=(500,200,820,520); C=320; G=4; BAR=40; ROWGAP=56
AGES={21:[12,16,20,24,28,32,36,40,44],14:[48,52,56,60,64,68,84,88,92]}
SRC={(21,'A'):E_['SRC_A_21'],(21,'B'):E_['SRC_B_21'],(14,'A'):E_['SRC_A_14'],(14,'B'):E_['SRC_B_14']}
def side(n,b):
    im=Image.new('RGB',(3*C+2*G,3*C+2*G),(20,20,20))
    for i,a in enumerate(AGES[n]):
        im.paste(Image.open(f"{SRC[(n,b)]}/S.rough.n{n}.age{a}.png").convert('RGB').crop(BOX),((i%3)*(C+G),(i//3)*(C+G)))
    return im
flip=lambda: secrets.randbelow(2)
nights=[21,14] if flip() else [14,21]
rows=[]
for n in nights:
    rows.append((n,'A','B') if flip() else (n,'B','A'))
same=(nights[flip()],)+(('A','A') if flip() else ('B','B'))
e=flip(); again=(rows[e][0],rows[e][2],rows[e][1])
tail=[('same',same,None),('again',again,e+1)]
if flip(): tail.reverse()
allrows=[('lot',r,None) for r in rows]+tail
S=3*C+2*G; W=2*S+BAR; H=len(allrows)*S+(len(allrows)-1)*ROWGAP
sheet=Image.new('RGB',(W,H),(20,20,20)); key=[]
for i,(kind,(n,l,r),of) in enumerate(allrows):
    y=i*(S+ROWGAP)
    sheet.paste(side(n,l),(0,y)); sheet.paste(Image.new('RGB',(BAR,S),(128,128,128)),(S,y)); sheet.paste(side(n,r),(S+BAR,y))
    if i: sheet.paste(Image.new('RGB',(W,8),(128,128,128)),(0,y-ROWGAP//2-4))
    key.append(f"row {i+1}: night {n}: left = {l}, right = {r}"+{'lot':'','same':' (the same strip twice)','again':f' (row {of} again, its sides changed)'}[kind])
out=E_['OUT']; sheet.save(out,optimize=True)
open(E_['KEYFILE'],'w').write('\n'.join(key)+'\n')
print(sheet.size, len(allrows),'rows; key written to KEYFILE, not printed')
