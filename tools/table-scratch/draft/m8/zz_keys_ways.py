import re,sys,glob,statistics as st
files=sorted(glob.glob(sys.argv[1]))
rows=[]  # per ZZP line
reads=[] # per read
for f in files:
    t=re.sub(r'\x1b\[[0-9;]*m','',open(f).read())
    first=True
    for l in t.split('\n'):
        if l.startswith('ZZP'):
            m=re.match(r'ZZP seed (\d+) \(([^)]*)\): worsts ([\d. ]+); least of the first three worsts ([\d.]+); least of all ([\d.]+); per tick least of three, its worst ([\d.]+) at (\d+); per tick least of all, its worst ([\d.]+) at (\d+); control worsts ([\d. ]+); control over 2.0 ([\d ]+)',l)
            w=[float(x) for x in m.group(3).split()]
            rows.append(dict(f=f,seed=m.group(1),at=m.group(2),w=w,l3=float(m.group(4)),la=float(m.group(5)),p3=float(m.group(6)),pa=float(m.group(8)),first=first,cw=[float(x) for x in m.group(10).split()],co=[int(x) for x in m.group(11).split()]))
            first=False
        elif l.startswith('ZZ seed'):
            m=re.match(r'ZZ seed (\d+) \(([^)]*)\) read (\d+): worst ([\d.]+) at (\d+);',l)
            d=dict(seed=m.group(1),at=m.group(2),r=int(m.group(3)),worst=float(m.group(4)),wt=int(m.group(5)))
            for what in ('goal','way','leave'):
                g=re.search(what+r' tick (\d+): step ([\d.]+) ms, stepLetGoRest ([\d.]+) \(([^)]*)\), the step\'s other parts ([\d.]+), control after ([\d.]+)',l)
                d[what]=dict(tick=int(g.group(1)),ms=float(g.group(2)),rest=float(g.group(3)),parts={k:float(v) for k,v in re.findall(r'(\w+) ([\d.]+)',g.group(4))},other=float(g.group(5)),ctl=float(g.group(6)))
            o=re.search(r'the other 197 ticks: middle ([\d.]+), worst ([\d.]+) at (\d+)',l)
            d['omid']=float(o.group(1)); d['ow']=float(o.group(2)); d['owt']=int(o.group(3))
            reads.append(d)
n=len(rows)
print(len(files),'runs,',n,'lines (a seed at a place),',len(reads),'reads')
def cnt(fn,sel=lambda r:True):
    rs=[r for r in rows if sel(r)]
    v=[fn(r) for r in rs]
    return f"{sum(1 for x in v if x>2.0)} of {len(v)} over 2.0, worst {max(v):.2f}, middle {st.median(v):.2f}"
ways=[('the row as it stands: least of 3 worsts',lambda r:r['l3']),
      ('per tick least of 3, then its worst',lambda r:r['p3']),
      ('one read thrown away, least of the next 3 worsts',lambda r:min(r['w'][1:4])),
      ('least of 5 worsts',lambda r:min(r['w'][:5])),
      ('least of 7 worsts',lambda r:min(r['w'][:7])),
      ('least of 9 worsts',lambda r:r['la']),
      ('per tick least of 9, then its worst',lambda r:r['pa'])]
for name,fn in ways:
    if len(rows[0]['w'])<9 and ('9' in name or '5' in name or '7' in name or 'thrown' in name): continue
    print(f"{name}: all lines {cnt(fn)}; the file's first line {cnt(fn,lambda r:r['first'])}; the other seven {cnt(fn,lambda r:not r['first'])}")
# whole-file pass: a run fails if any of its 8 lines is over
byf={}
for r in rows: byf.setdefault(r['f'],[]).append(r)
for name,fn in ways:
    if len(rows[0]['w'])<9 and ('9' in name or '5' in name or '7' in name or 'thrown' in name): continue
    bad=sum(1 for f,rs in byf.items() if any(fn(r)>2.0 for r in rs))
    print(f"  runs of the file red by '{name}': {bad} of {len(byf)}")
# reads: fraction over, where
over=[d for d in reads if d['worst']>2.0]
print('reads with a tick over 2.0:',len(over),'of',len(reads))
def where(d):
    for what in ('goal','way','leave'):
        if d['wt']==d[what]['tick']: return what
    return 'other'
from collections import Counter
print(' its worst tick is:',Counter(where(d) for d in over))
# per kind of tick: how many over 2.0, and medians
for what in ('goal','way','leave'):
    v=[d[what]['ms'] for d in reads]
    v1=[d[what]['ms'] for d in reads if d['r']==1 and d['seed']=='1987' and d['at']=='0.44,0']
    print(f" {what}: middle {st.median(v):.2f}, over 2.0 at {sum(1 for x in v if x>2.0)} of {len(v)}, worst {max(v):.2f}; the file's first read: middle {st.median(v1):.2f}, worst {max(v1):.2f}, over at {sum(1 for x in v1 if x>2.0)} of {len(v1)}")
    pc=Counter()
    for d in reads:
        if d[what]['ms']>2.0:
            p=dict(d[what]['parts']); p['other parts of the step']=d[what]['other']
            pc[max(p,key=p.get)]+=1
    print('   largest part in those over:',dict(pc))
ow=[d['ow'] for d in reads]
print(f" the other 197 ticks: a tick over 2.0 in {sum(1 for x in ow if x>2.0)} of {len(ow)} reads; worst {max(ow):.2f}; middle of middles {st.median([d['omid'] for d in reads]):.3f}")
cw=[x for r in rows for x in r['cw']]; co=[x for r in rows for x in r['co']]
print(f" control: a piece over 2.0 in {sum(1 for x in co if x>0)} of {len(co)} reads; pieces over {sum(co)} of {len(co)*200}; worst {max(cw):.2f}")
