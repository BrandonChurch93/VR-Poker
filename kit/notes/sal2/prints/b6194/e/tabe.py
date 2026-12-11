# B6194 (4): the elbow's side read, tables from the prints of /dev/shm/b6194/e (or a folder given)
import re,sys,math
D=sys.argv[1] if len(sys.argv)>1 else '/dev/shm/b6194/e'
def rd(t,s):
    R=[]
    for l in open(f'{D}/e.{t}.seed{s}.txt'):
        m=re.search(r'age (\d+) "([^"]*)" weight ([\d.]+) \| the elbow\'s turn, deg: clip (-?\d+), rig (\S+), over (\S+), drawn (-?\d+) \| drawn elbow (\S+): step (\S+), (-?[\d.]+) over the felt, ([\d.]+) from the middle \| the clip\'s elbow (-?[\d.]+) over the felt, ([\d.]+) from the middle \| PAPER 1 \(turn by the weight\) step (\S+), (-?[\d.]+) over the felt, ([\d.]+) from the middle \| PAPER 2 \(the clip\'s turn\) step (\S+), (-?[\d.]+) over the felt, ([\d.]+) from the middle',l)
        if m:
            g=m.groups(); f=lambda x: None if x in('-','none') else float(x)
            R.append(dict(age=int(g[0]),act=g[1],w=float(g[2]),clip=float(g[3]),rig=f(g[4]),over=f(g[5]),drawn=float(g[6]),E=tuple(float(x) for x in g[7].split(',')),st=f(g[8]),h=float(g[9]),r=float(g[10]),ch=float(g[11]),cr=float(g[12]),p1=f(g[13]),p1h=float(g[14]),p1r=float(g[15]),p2=f(g[16]),p2h=float(g[17]),p2r=float(g[18])))
    return R
def kept(s):
    K={}
    for l in open(f'/tmp/k/b6042/places.join.seed{s}.txt'):
        m=re.search(r'age (-?\d+) "[^"]*" hold \S+ wrist \S+ elbow (\S+) ',l)
        if m: K[int(m.group(1))]=tuple(float(x) for x in m.group(2).split(','))
    return K
out=[]
runs=[('rough',3),('rough',7),('rough',11),('rough',12),('film',7)]
out.append('| run | whole steps | THE CHECK: drawn elbow against the kept print, largest difference of a coordinate, mm | rig against drawn, largest, deg (steps with a weight over 0) | the clip\'s turn: age 0, least, most, age 84 | the clip\'s turn from age 36: least, most | the clip\'s elbow ages 68 to 84: over the felt, from the middle |')
out.append('|---|---|---|---|---|---|---|')
for t,s in runs:
    R=rd(t,s); K=kept(s)
    dm=max(max(abs(a-b) for a,b in zip(r['E'],K[r['age']])) for r in R if r['age'] in K)
    rg=[(abs(r['rig']-r['drawn']),r['age']) for r in R if r['rig'] is not None]
    cl=[r['clip'] for r in R if r['age']<=84]; c36=[r['clip'] for r in R if 36<=r['age']<=84]
    e=[r for r in R if 68<=r['age']<=84]
    a84=[r for r in R if r['age']==84][0]['clip']
    out.append(f"| {t} night {s} | {len(R)} | {dm:.1f} | {max(rg)[0]:.0f} at age {max(rg)[1]} | {R[0]['clip']:.0f}, {min(cl):.0f}, {max(cl):.0f}, {a84:.0f} | {min(c36):.0f}, {max(c36):.0f} | {min(r['ch'] for r in e):.1f} to {max(r['ch'] for r in e):.1f}; {min(r['cr'] for r in e):.1f} to {max(r['cr'] for r in e):.1f} |")
out.append('')
out.append('| run | elbow | steps over 60, ages 0 to 4 | ages 4 to 68 | ages 68 to 84 | all | largest | whole steps under the felt inside 600 mm | lowest over the felt at any distance (age, from the middle) | whole steps under the felt at any distance |')
out.append('|---|---|---|---|---|---|---|---|---|---|')
for t,s in runs:
    R=[r for r in rd(t,s) if r['age']<=84]
    for nm,ks,kh,kr in (('DRAWN','st','h','r'),('PAPER 1','p1','p1h','p1r'),('PAPER 2','p2','p2h','p2r')):
        st=[(r['age'],r[ks]) for r in R if r[ks] is not None]
        a=[f"{v:.1f}" for ag,v in st if ag<=4 and v>60]; b=[v for ag,v in st if 4<ag<=68 and v>60]; c=[f"{ag-4} to {ag}: {v:.1f}" for ag,v in st if ag>68 and v>60]
        n=sum(1 for ag,v in st if v>60); ins=sum(1 for r in R if r[kh]<0 and r[kr]<600); anyu=sum(1 for r in R if r[kh]<0)
        lo=min(R,key=lambda r:r[kh])
        out.append(f"| {t} night {s} | {nm} | {', '.join(a) or 'none'} | {len(b)} | {'; '.join(c) or 'none'} | {n} | {max(v for ag,v in st):.1f} | {ins} | {lo[kh]:.1f} (age {lo['age']}, {lo[kr]:.1f}) | {anyu} |")
out.append('')
for t,s in runs[:4]:
    out.append(f'NIGHT {s} {t}: age: weight | turn clip, rig, drawn | drawn step, over felt, from middle | PAPER 1 step, over felt | PAPER 2 step, over felt, from middle')
    for r in rd(t,s):
        if r['age']<=16 or r['age']>=60:
            g=lambda x: '-' if x is None else f'{x:.1f}'; q=lambda x: 'none' if x is None else f'{x:.0f}'
            out.append(f"  {r['age']}: {r['w']:.3f} | {r['clip']:.0f}, {q(r['rig'])}, {r['drawn']:.0f} | {g(r['st'])}, {r['h']:.1f}, {r['r']:.1f} | {g(r['p1'])}, {r['p1h']:.1f} | {g(r['p2'])}, {r['p2h']:.1f}, {r['p2r']:.1f}")
open('/tmp/k/b6194/tablee.md','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
