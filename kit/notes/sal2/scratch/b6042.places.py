import re,sys,math
def v(s): return tuple(float(x) for x in s.split(','))
def d(a,b): return math.dist(a,b)
for seed in (3,7,11,12):
    rows={}
    for l in open(f'places.join.seed{seed}.txt'):
        m=re.match(r'PL seed \d+ age (-?\d+) "([^"]*)" hold (\S+) wrist (\S+) elbow (\S+) shoulder (\S+) \| shoulder-wrist (\S+) upper (\S+) fore (\S+) \| keys drawn (\S+) \| over the felt: hold (\S+), lowest bone (\S+) (\S+), lowest drawn point of the hand (\S+)',l)
        if m:
            a=int(m[1]); rows[a]=dict(act=m[2],hold=v(m[3]),wrist=v(m[4]),elbow=v(m[5]),sh=v(m[6]),sw=float(m[7]),up=float(m[8]),fo=float(m[9]),keys=v(m[10]),hf=float(m[11]),lbn=m[12],lb=float(m[13]),ls=float(m[14]))
        elif 'named' in l or 'keys_lost' in l: print(l.strip()[:160])
    ages=sorted(rows)
    print(f'seed {seed}: age | hold step | elbow step | shoulder step | stretch (sw/(up+fo)) | hold over felt | hold to keys (flat, up) | lowest bone | lowest skin | action')
    for a in ages:
        r=rows[a]; p=rows.get(a-4)
        hs=d(r['hold'],p['hold']) if p else float('nan'); es=d(r['elbow'],p['elbow']) if p else float('nan'); ss=d(r['sh'],p['sh']) if p else float('nan')
        flat=math.hypot(r['hold'][0]-r['keys'][0],r['hold'][2]-r['keys'][2]); up=r['hold'][1]-r['keys'][1]
        print(f"  {a:3d} | {hs:6.1f} | {es:6.1f} | {ss:5.1f} | {r['sw']:.1f}/{r['up']+r['fo']:.1f}={r['sw']/(r['up']+r['fo']):.3f} | {r['hf']:5.1f} | {flat:6.1f}, {up:6.1f} | {r['lbn']} {r['lb']:.1f} | {r['ls']:.1f} | {r['act']}")
    def chord(a,b): return d(rows[a]['hold'],rows[b]['hold'])
    def path(a,b): return sum(d(rows[x]['hold'],rows[x-4]['hold']) for x in range(a+4,b+1,4))
    for nm,a,b in (('reach',0,28),('carry',28,56),('home',56,84)):
        c=chord(a,b); p=path(a,b)
        print(f"  {nm}: straight {c:.1f} mm, drawn path {p:.1f} mm in {(b-a)//4} steps; straight/7 {c/7:.1f}, /8 {c/8:.1f}, /9 {c/9:.1f}, /10 {c/10:.1f}; steps needed under 60: {math.ceil(c/60)}")
    print(f"  rest hold at age 0 {rows[0]['hold']}, at 28 {rows[28]['hold']}, at 56 {rows[56]['hold']}, at 84 {rows[84]['hold']}, at 88 {rows[88]['hold']}")
    print(f"  shoulder at age 0 {rows[0]['sh']}, at 28 {rows[28]['sh']}, at 56 {rows[56]['sh']}")
