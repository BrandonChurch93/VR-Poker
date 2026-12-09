from PIL import Image
import json, collections, sys
t=sys.argv[1]; box=(585,425,705,500)
a=Image.open(f'd8/{t}.before.png').convert('RGB'); b=Image.open(f'd8/{t}.id.png').convert('RGB')
tab=json.load(open(f'd8/{t}.islands.json'))
def dec(c):
    r,g,bb=c
    if c==(0,0,0): return 'room/other'
    if max(c)<=6: return 'not cream'
    if any((v-8)%16>2 and (v-8)%16<14 for v in c): return 'mixed'
    k=[round((v-8)/16) for v in c]; return k[0]+16*k[1]+256*k[2]-1
cnt=collections.Counter(); bb={}
for y in range(box[1],box[3]):
    for x in range(box[0],box[2]):
        j=dec(b.getpixel((x,y))); cnt[j]+=1
        m=bb.setdefault(j,[x,y,x,y]); m[0]=min(m[0],x);m[1]=min(m[1],y);m[2]=max(m[2],x);m[3]=max(m[3],y)
for j,nn in cnt.most_common(16):
    q=tab[j] if isinstance(j,int) and j<len(tab) else None
    print(t,j,nn,'px, px box',bb[j], q and ('verts',q['verts'],'file min',q['min'],'max',q['max'],'paint',q['c']))
S=Image.new('RGB',(120*6*2+10,75*6),(255,255,255))
S.paste(a.crop(box).resize((720,450),Image.NEAREST),(0,0)); S.paste(b.crop(box).resize((720,450),Image.NEAREST),(730,0)); S.save(f'd8/{t}.pair.png')
