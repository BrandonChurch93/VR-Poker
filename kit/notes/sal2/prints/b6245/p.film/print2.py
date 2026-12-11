import json
from PIL import Image, ImageDraw, ImageFont
import numpy as np
D='/dev/shm/b6220/p.film/'
j=json.load(open(D+'draw2.json'))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
for i,o in enumerate(j['stills'],1):
    E=Image.open(D+'E%d.png'%i).convert('RGB'); W,H=E.size
    ex,ey=o.get('elbowPx') or [W//2,H//2]
    x0=max(0,min(W-320,ex-160)); y0=max(0,min(H-240,ey-120))
    cut=E.crop((x0,y0,x0+320,y0+240)).resize((640,480),Image.NEAREST)
    cut.save(D+'cut%d.x2.png'%i)
    pr=Image.new('RGB',(W+644,H+24),(20,20,20)); dr=ImageDraw.Draw(pr)
    at=o['cam']['at'] if 'cam' in o else [0,0,0]
    dr.text((4,4),'B6245 (2) film night 7 age %d, tick %d | still %d, eye at %.0f, %.0f, %.0f mm (%s), fov %.0f | as the game draws, no paint'%(j['AGE'],j['tick'],i,at[0]*1000,at[1]*1000,at[2]*1000,o['label'],o['cam']['fov'] if 'cam' in o else 0),font=f,fill=(230,230,230))
    pr.paste(E,(0,24)); pr.paste(cut,(W+4,24))
    lines=['the cut: 320 x 240 px of the still at x %d, y %d'%(x0,y0),'(about the elbow joint\'s pixel %d, %d),'%(ex,ey),'every pixel doubled; no paint']
    for k,l in enumerate(lines): dr.text((W+8,24+488+k*20),l,font=f,fill=(230,230,230))
    pr.save(D+'print.b6245-2.film.n7.age%02d.still%d.png'%(j['AGE'],i))
    if 'C' in [] : pass
    A=np.asarray(E).astype(int)
    try:
        C=np.asarray(Image.open(D+'C%d.png'%i).convert('RGB')).astype(int)
        df=np.abs(C-A).max(axis=2)>8; col=(C[:,:,0]>180)&(C[:,:,2]>180)&(C[:,:,1]<90)
        print('still',i,'C still vs plain: changed',int(df.sum()),'by colour',int(col.sum()),'| M by mask',o.get('M'))
    except Exception as e: print('no C',e)
    fi=o.get('first',{}); M=o.get('M',0)
    cat=lambda n: 'V' if n=='THE SLEEVE' else 'R' if 'tablerail' in n else 'T' if ('tabletable' in n or 'tablefelt' in n) else 'Hd' if n.endswith('sal_body') else 'Sal other' if '/sal_' in n else 'money' if 'every ' in n else 'other'
    s={}
    for n,c in fi.items(): s[cat(n)]=s.get(cat(n),0)+c
    si={}
    for n,c in o.get('firstI',{}).items(): si[cat(n)]=si.get(cat(n),0)+c
    print('still',i,o['label'],'M',M,s,'| in-body px',o.get('I'),si,'| Ri',si.get('R',0)+si.get('T',0),'| box',o.get('tableFirstBox'),'| elbow px',o.get('elbowPx'),'| cam',o.get('cam'))
    print('   first, full:',json.dumps(fi)[:700]); print('   firstI:',json.dumps(o.get('firstI'))[:500])
print('inside',j['inside']['n'],j['inside']['byMesh'],'tris',j['sleeveTris'],j['byMesh'],'inBody',j['inBodyTris'],'free',j.get('free'),'seat',j['seat'])
