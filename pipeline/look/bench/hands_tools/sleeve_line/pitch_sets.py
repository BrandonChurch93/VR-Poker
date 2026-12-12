import re
from collections import defaultdict
U=[]
for l in open('/tmp/wp/fo51/pitch_places.txt'):
    m=re.match(r"UNIT (\w+) (\d+) (left|right): the wrist ([0-9.]+) mm from the shoulder, ([0-9.]+) mm over the top; today the forearm ([0-9.]+) deg up(, HELD to its own side)? \(the sum against the model's own ([0-9.]+) mm apart\); (.*)",l)
    if not m: continue
    d=dict(u="%s %s"%(m.group(1),m.group(2)),hand=m.group(3),el0=float(m.group(6)),chk=float(m.group(8)),rest=m.group(9))
    for n in ('glass.You','the ashtray','his roll'):
        w=re.search(re.escape(n)+r" today ([-+0-9.]+) mm, to 14 mm (?:([0-9.]+) deg|NONE to 90 deg \(the most ([-+0-9.]+) mm at ([0-9.]+) deg\))",d['rest'])
        d[n]=(float(w.group(1)),float(w.group(2)) if w.group(2) else None,float(w.group(3)) if w.group(3) else None)
    w=re.search(r"ALL THREE to 0 mm: (?:([0-9.]+) deg|NONE)",d['rest']); d['a0']=float(w.group(1)) if w.group(1) else None
    w=re.search(r"ALL THREE to 14 mm: (?:([0-9.]+) deg: the elbow ([0-9.]+) mm higher, ([0-9.]+) mm over the top \((OVER|under).*?the wrist bent ([0-9.]+) deg \(today ([0-9.]+);.*?end ([0-9.]+) mm over the top, ([0-9.]+) mm from the eyes|NONE to 90 deg \(the most ([-+0-9.]+) mm at ([0-9.]+) deg\))",d['rest'])
    d['a14']=tuple(float(x) if x not in (None,'OVER','under') else x for x in w.groups())
    w=re.search(r"EVERY STANDING THING \(\d+\) to 14 mm: (?:([0-9.]+) deg|NONE to 90 deg \(the most ([-+0-9.]+) mm at ([0-9.]+) deg\))",d['rest']); d['e14']=(float(w.group(1)) if w.group(1) else None, float(w.group(2)) if w.group(2) else None)
    U.append(d)
print("units",len(U),"; the sum against the model's own, the most apart %.2f mm"%max(d['chk'] for d in U),"; today's forearm %.2f to %.2f deg up"%(min(d['el0'] for d in U),max(d['el0'] for d in U)))
for hand in ('right','left'):
    V=[d for d in U if d['hand']==hand]
    for n in ('glass.You','the ashtray','his roll'):
        inn=[d for d in V if d[n][0]<BAR] if False else [d for d in V if d[n][0]<14]
        found=[d for d in inn if d[n][1] is not None]; none=[d for d in inn if d[n][1] is None]
        s="%s hand, %s: under 14 mm today at %d of %d places (in it, under 0, at %d)"%(hand,n,len(inn),len(V),sum(1 for d in inn if d[n][0]<0))
        if found: s+="; a pitch to 14 mm found at %d: %.2f to %.2f deg (%s)"%(len(found),min(d[n][1] for d in found),max(d[n][1] for d in found),", ".join("%s %.2f"%(d['u'],d[n][1]) for d in found))
        if none: s+="; NONE to 90 deg at %d (%s)"%(len(none),", ".join("%s the most %+.1f mm"%(d['u'],d[n][2]) for d in none))
        print(s)
    need=[d for d in V if any(d[n][0]<14 for n in ('glass.You','the ashtray','his roll'))]
    f=[d for d in need if d['a14'][0] is not None]; nn=[d for d in need if d['a14'][0] is None]
    print("%s hand, ALL THREE: a lift is asked at %d of %d places; found to 14 mm at %d, NONE at %d; to 0 mm found at %d"%(hand,len(need),len(V),len(f),len(nn),sum(1 for d in need if d['a0'] is not None)))
    if f:
        print("   where found: the pitch %.2f to %.2f deg; the elbow %.1f to %.1f mm higher, %.1f to %.1f mm over the top, OVER the 255.0 mm line at %d of %d; the wrist bent %.1f to %.1f deg (today %.1f to %.1f), over 75 deg at %d; the straight sleeve's end %.1f to %.1f mm over the top, %.1f to %.1f mm from the eyes"%(min(d['a14'][0] for d in f),max(d['a14'][0] for d in f),min(d['a14'][1] for d in f),max(d['a14'][1] for d in f),min(d['a14'][2] for d in f),max(d['a14'][2] for d in f),sum(1 for d in f if d['a14'][3]=='OVER'),len(f),min(d['a14'][4] for d in f),max(d['a14'][4] for d in f),min(d['a14'][5] for d in f),max(d['a14'][5] for d in f),sum(1 for d in f if d['a14'][4]>75),min(d['a14'][6] for d in f),max(d['a14'][6] for d in f),min(d['a14'][7] for d in f),max(d['a14'][7] for d in f)))
    e=[d for d in V if d['e14'][0] is None]
    print("   %s hand, EVERY STANDING THING to 14 mm: found at %d of %d places, NONE at %d (%s)"%(hand,len(V)-len(e),len(V),len(e),", ".join("%s %+.1f"%(d['u'],d['e14'][1]) for d in e)))
