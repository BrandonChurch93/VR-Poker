import re,sys
log=open(sys.argv[1]).read()
log=re.sub(r'\x1b\[[0-9;]*m','',log)
R={}
for m in re.finditer(r'KA away (\w+) seed (\d+) SET (\d+) (.*)',log):
    tier,seed,i,rest=m.group(1),int(m.group(2)),int(m.group(3)),m.group(4)
    mm=re.search(r'landing moved (\d+) mm at (-?\d+) off',rest)
    sa,sd=(int(mm.group(1)),int(mm.group(2))) if mm else (0,0)
    b=re.search(r'by ages 29-58 (\d+)/(\d+), 59-84 (\d+)/(\d+)',rest)
    f=int(b.group(1))+int(b.group(3)); g=int(b.group(2))+int(b.group(4))
    gd={}
    x=re.search(r"miss ([\d.]+) at (\d+)",rest); gd['miss']=x.group(1)
    x=re.search(r"from the keys' ride ([\d.]+)",rest); gd['ride']=x.group(1)
    x=re.search(r"hold's step ([\d.]+)",rest); gd['hstep']=x.group(1)
    x=re.search(r"over (\d+)",rest); gd['wr']=x.group(1)
    x=re.search(r"elbow's step ([\d.]+) at (\d+), under (\d+), lowest (-?[\d.]+)",rest); gd['estep']=x.group(1)+'@'+x.group(2); gd['eund']=x.group(3)
    x=re.search(r"forearm under (\d+)",rest); gd['fore']=x.group(1) if x else '?'
    R[(tier,seed,sd,sa)]=(f,g,gd)
tiers=sorted({k[0] for k in R}); seeds=[s for s in [7,3,11,13] if any(k[1]==s for k in R)]
for t in tiers:
  for s in seeds:
    print(f"== {t} night {s}: as it stands {R[(t,s,0,0)][:2]} guards {R[(t,s,0,0)][2]}")
    for sd in sorted({k[2] for k in R if k[0]==t and k[1]==s and k[3]>0}, key=lambda v:(abs(v),-v)):
        row=[]; first=None
        for sa in sorted({k[3] for k in R if k[0]==t and k[1]==s and k[2]==sd and k[3]>0}):
            f,g,gd=R[(t,s,sd,sa)]; row.append(f"{sa}:{f}/{g}")
            if first is None and f==0 and g==0: first=(sa,gd)
        print(f"  at {sd:>4}: "+' '.join(row)+("  | first 0/0 at %d mm; guards %s"%first if first else "  | none"))
