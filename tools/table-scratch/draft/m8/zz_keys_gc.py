import re,sys,glob,statistics as st
from collections import Counter,defaultdict
files=sorted(glob.glob(sys.argv[1]))
q=defaultdict(list); tot=Counter(); over=[]; gcms=[]; under=[]; nogc=[]
runs_red=defaultdict(set)
for f in files:
    t=re.sub(r'\x1b\[[0-9;]*m','',open(f).read())
    first=None
    for l in t.split('\n'):
        if l.startswith('ZZQ'):
            m=re.match(r'ZZQ seed (\d+) \(([^)]*)\) (after \d reads thrown away|first \d reads): least of (?:three )?worsts ([\d.]+); per tick least(?: of three)?, its worst ([\d.]+)',l)
            key=m.group(1)+' '+m.group(2)
            if first is None: first=key
            isfirst = key==first
            for name,v in (('least of worsts',float(m.group(4))),('per tick least',float(m.group(5)))):
                q[(m.group(3),name,isfirst)].append(v)
                if v>2.0: runs_red[(m.group(3),name)].add(f)
        elif l.startswith('ZZG collections'):
            m=re.match(r'ZZG collections: (\d+) \(in a tick (\d+), in a control piece (\d+), outside both (\d+)\); ticks over 2.0: (\d+) of (\d+), with a collection inside (\d+), and still over 2.0 with the collection\'s ms taken off (\d+); control pieces over 2.0: (\d+) of (\d+), with a collection inside (\d+)',l)
            for k,v in zip(('gcs','intick','inctl','outside','overT','ticks','overTgc','overTstill','overC','ctls','overCgc'),m.groups()): tot[k]+=int(v)
        elif l.startswith('ZZG ') or l.startswith('ZZH '):
            m=re.match(r'ZZ[GH] seed (\d+) \(([^)]*)\) read (\d+) tick (\d+)( \(keys \d\))?: ([\d.]+) ms; (.*)',l)
            ms=float(m.group(6)); g=re.findall(r'([a-z\- ]+?) ([\d.]+)(?:,|$)',m.group(7))
            kind='keys' if m.group(5) else 'other'
            if 'no collection' in m.group(7):
                nogc.append((ms,kind,int(m.group(3)),m.group(1)+' '+m.group(2)))
            else:
                for k,v in g: gcms.append((float(v),k.strip(),kind,ms))
print(len(files),'runs;',dict(tot))
v=[x[0] for x in gcms]
print(f"collections inside a tick: {len(v)}; ms middle {st.median(v):.2f}, least {min(v):.2f}, worst {max(v):.2f}; over 2.0 by themselves {sum(1 for x in v if x>2.0)}; kinds {dict(Counter(x[1] for x in gcms))}; in one of the keys' three ticks {sum(1 for x in gcms if x[2]=='keys')}, in another tick {sum(1 for x in gcms if x[2]=='other')}")
print(f"ticks over 2.0 with no collection: {len(nogc)}; of them in the keys' three ticks {sum(1 for x in nogc if x[1]=='keys')} (in read 1 of the file's first line: {sum(1 for x in nogc if x[1]=='keys' and x[2]==1 and x[3]=='1987 0.44,0')}); ms middle {st.median([x[0] for x in nogc]) if nogc else 0:.2f}, worst {max([x[0] for x in nogc]) if nogc else 0:.2f}")
for (way,name,isfirst),vals in sorted(q.items()):
    print(f"{way:28} {name:16} {'first line ' if isfirst else 'other seven'}: over 2.0 {sum(1 for x in vals if x>2.0)} of {len(vals)}, worst {max(vals):.2f}, middle {st.median(vals):.2f}")
for k,s in sorted(runs_red.items()): pass
for way in sorted(set(k[0] for k in q)):
    for name in ('least of worsts','per tick least'):
        print(f"runs red: {way} / {name}: {len(runs_red[(way,name)])} of {len(files)}")
