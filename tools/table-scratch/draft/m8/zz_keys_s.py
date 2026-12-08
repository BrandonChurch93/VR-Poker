import re,sys,glob,statistics as st
from collections import Counter
files=sorted(glob.glob(sys.argv[1]))
tot=Counter(); w=[]; still=[]; red=Counter(); qred=Counter(); zq=[]
for f in files:
    t=re.sub(r'\x1b\[[0-9;]*m','',open(f).read())
    first=True; r3=False; rp=False; q={}
    for l in t.split('\n'):
        if l.startswith('ZZW'):
            m=re.match(r'ZZW seed (\d+) \(([^)]*)\) with the waiting taken off: worsts ([\d. ]+); least of the first three worsts ([\d.]+); per tick least of three, its worst ([\d.]+)',l)
            ws=[float(x) for x in m.group(3).split()]
            w.append(dict(first=first,l3=float(m.group(4)),p3=float(m.group(5)),ws=ws)); first=False
        elif l.startswith('ZZQ'):
            m=re.match(r'ZZQ seed (\d+) \(([^)]*)\) (after \d reads thrown away|first \d reads): least of (?:three )?worsts ([\d.]+); per tick least(?: of three)?, its worst ([\d.]+)',l)
            for name,v in (('least of worsts',float(m.group(4))),('per tick least',float(m.group(5)))):
                if v>2.0: q[(m.group(3),name)]=1
        elif l.startswith('ZZS'):
            m=re.match(r"ZZS ticks over 2.0: (\d+) \(in the keys' three ticks (\d+)\); the waiting for a processor inside them: middle ([\d.]+) ms, most ([\d.]+); with no waiting at all (\d+); still over 2.0 with the waiting taken off (\d+) \(keys' three (\d+); read 1 of the file's first line (\d+)\); still over with the waiting and the collection taken off (\d+); the process's processor time in those still over: middle ([\d.]+) ms; control pieces over 2.0: (\d+), still over with the waiting taken off (\d+); waiting in all ticks ([\d.]+) ms of ([\d.]+), in all control pieces ([\d.]+) ms of ([\d.]+)",l)
            g=m.groups()
            for k,i in (('over',0),('overKeys',1),('noWait',4),('still',5),('stillKeys',6),('stillFirst',7),('stillNoGc',8),('overC',10),('stillC',11)): tot[k]+=int(g[i])
            for k,i in (('waitT',12),('msT',13),('waitC',14),('msC',15)): tot[k]+=float(g[i])
        elif l.startswith('ZZT'):
            m=re.match(r'ZZT seed (\d+) \(([^)]*)\) read (\d+) tick (\d+)( \(keys \d\))?: ([\d.]+) ms, waiting ([\d.]+), the process\'s processor time ([\d.]+); (.*)',l)
            still.append(dict(line=m.group(1)+' '+m.group(2),read=int(m.group(3)),keys=bool(m.group(5)),ms=float(m.group(6)),wait=float(m.group(7)),cpu=float(m.group(8)),gc=m.group(9)))
    for k in q: qred[k]+=1
print(len(files),'runs;',{k:(round(v,1) if isinstance(v,float) else v) for k,v in tot.items()})
for name,fn in (('least of the first three worsts',lambda r:r['l3']),('per tick least of three',lambda r:r['p3']),('one read thrown away, least of the next three worsts',lambda r:min(r['ws'][1:4])),('least of nine worsts',lambda r:min(r['ws']))):
    a=[fn(r) for r in w if r['first']]; b=[fn(r) for r in w if not r['first']]
    runs=sum(1 for i in range(0,len(w),8) if any(fn(r)>2.0 for r in w[i:i+8]))
    print(f"with the waiting taken off, {name}: first line over 2.0 {sum(1 for x in a if x>2.0)} of {len(a)} (worst {max(a):.2f}, middle {st.median(a):.2f}); other seven {sum(1 for x in b if x>2.0)} of {len(b)} (worst {max(b):.2f}, middle {st.median(b):.2f}); runs red {runs} of {len(files)}")
for k,v in sorted(qred.items()):
    if k[0] in ('after 0 reads thrown away','after 1 reads thrown away','first 5 reads','first 7 reads'): print('wall, runs red:',k,v,'of',len(files))
if still:
    own=[d['ms']-d['wait'] for d in still]
    print(f"ticks still over with the waiting off: {len(still)}; ms less waiting: middle {st.median(own):.2f}, worst {max(own):.2f}; with a collection named {sum(1 for d in still if d['gc']!='no collection')}; kinds {dict(Counter(re.sub(r' [0-9.]+','',d['gc']) for d in still))}")
    ng=[d for d in still if d['gc']=='no collection']
    print(f" no collection: {len(ng)}; keys' three {sum(1 for d in ng if d['keys'])}; by read {dict(sorted(Counter(d['read'] for d in ng).items()))}; first line read 1-3 keys {sum(1 for d in ng if d['keys'] and d['line']=='1987 0.44,0' and d['read']<=3)}; processor time middle {st.median([d['cpu'] for d in ng]) if ng else 0:.2f} against ms-less-waiting middle {st.median([d['ms']-d['wait'] for d in ng]) if ng else 0:.2f}")
    k=[d for d in ng if not d['keys']]
    print(f" no collection and not the keys' ticks: {len(k)}; ms less waiting middle {st.median([d['ms']-d['wait'] for d in k]) if k else 0:.2f} worst {max([d['ms']-d['wait'] for d in k]) if k else 0:.2f}")
