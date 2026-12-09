# shift.py <lm.json> [gain]: the creases' lines moved along their rays by the measured "this less sheet" (sculpt.json, text replacement)
import json, re, sys, numpy as np
p='/home/user/workspace/VR-Poker/pipeline/heads/vince/sculpt.json'; s=open(p).read()
lm=json.load(open(sys.argv[1])); gain=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
MID={'L':(52.0,2.0),'R':(-52.0,0.0)}
def delta(eye, ang, upper):
    rows=[r for r in lm[eye] if (r['deg']<180)==upper]
    a=np.array([r['deg'] for r in rows],dtype=float); d=np.array([r['thisLessSheetMm'] for r in rows],dtype=float)
    v=float(np.interp(ang,a,d))
    out=max(0.0, max(a.min()-ang, ang-a.max()))      # beyond the measured rays the move dies out over 25 degrees
    return v*max(0.0,1-out/25.0)
moved={}
def fmt(v):
    v=round(float(v),1); return str(int(v)) if v==int(v) else str(v)
for name,eye,upper in (('lidCreaseL','L',True),('lidCreaseR','R',True),('bagL','L',False),('bagR','R',False),('hoodValleyL','L',True),('hoodValleyR','R',True)):
    m=re.search(r'("name": "%s".*?"pts": )(\[\[.*?\]\])'%name,s); pts=json.loads(m.group(2)); new=[]
    for x,z in pts:
        v=np.array([x-MID[eye][0],z-MID[eye][1]]); r=np.linalg.norm(v); ang=np.degrees(np.arctan2(v[1],v[0]))%360
        dl=delta(eye,ang,upper)*gain; q=np.array([x,z])-v/r*dl; new.append([round(float(q[0]),1),round(float(q[1]),1)])
        if not name.startswith('hoodValley'): moved[(eye,round(x,2),round(z,2))]=new[-1]
    txt='['+', '.join('[%s, %s]'%(fmt(a),fmt(b)) for a,b in new)+']'
    s=s[:m.start(2)]+txt+s[m.end(2):]
    print(name,[round(float(np.hypot(a[0]-b[0],a[1]-b[1])),1) for a,b in zip(pts,new)])
for eye in 'LR':
    m=re.search(r'("rim": \{.*?"%s": )(\[\[.*?\]\])'%eye,s,re.S); pts=json.loads(m.group(2)); n=0; new=[]
    for x,z in pts:
        k=(eye,round(x,2),round(z,2))
        if k in moved: new.append(moved[k]); n+=1
        else: new.append([x,z])
    txt='['+', '.join('[%s, %s]'%(fmt(a),fmt(b)) for a,b in new)+']'
    s=s[:m.start(2)]+txt+s[m.end(2):]; print('rim',eye,n,'of',len(pts))
json.loads(s); open(p,'w').write(s)
