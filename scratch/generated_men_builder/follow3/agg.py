import re,sys,collections
def read(fn):
    L=open(fn).read().split('\n')
    res=[];cur=None;seed=None
    for i,l in enumerate(L):
        m=re.match(r'==== night.first seed (\d+): ended on tick (\d+)',l)
        if m: seed=int(m.group(1)); continue
        m=re.match(r'\(B\) (\w+), seed (\d+): ticks of a push action of his \(ante, call, raise, push a bet\) (\d+), drawn steps (\d+); with a vertex.*?: (\d+) ticks on (\d+) drawn steps; most vertices in on a tick (\d+); deepest flat ([\d.]+) mm',l)
        if m:
            cur=dict(who=m.group(1),seed=int(m.group(2)),ticks=int(m.group(3)),steps=int(m.group(4)),inT=int(m.group(5)),inS=int(m.group(6)),most=int(m.group(7)),deep=float(m.group(8)),ante=[],worst=[])
            res.append(cur); continue
        if cur is None: continue
        s=l.strip()
        if s.startswith('drawn steps by action and part:'):
            part=collections.Counter();act=collections.Counter()
            for it in s.split(':',1)[1].split(';'):
                it=it.strip()
                m=re.match(r'(.+?)\.(\d) \| (.+): (\d+)$',it)
                if not m: print('UNPARSED',it[:80]); continue
                part[m.group(3)]+=int(m.group(4)); act[m.group(1)]+=int(m.group(4))
            cur['part']=part;cur['act']=act
        elif s.startswith('drawn steps by finger:'):
            cur['fing']=s
        elif s.startswith('ante:'): cur['ante'].append(s)
        elif s.startswith('worst:'): cur['worst'].append(s)
    return res
for fn in sys.argv[1:]:
    print('FILE',fn)
    for c in read(fn):
        print(f"{c['who']} seed {c['seed']}: push ticks {c['ticks']}, drawn steps {c['steps']}; in: {c['inT']} ticks, {c['inS']} steps ({100*c['inS']/c['steps']:.1f}%); most {c['most']}; deep {c['deep']}")
        print('   part:',dict(c['part']),'sum',sum(c['part'].values()))
        print('   act:',dict(c['act']))
        print('   ',c['fing'])
        # ante lines: per ante since, count by part
        per=collections.OrderedDict()
        for a in c['ante']:
            m=re.match(r'ante: seed \d+ tick (\d+) (\S+ ?\S*)\.(\d) since (\d+), (\S+) step (\d+), ([^:]+): (\d+) vertices in \(([^)]*)\)',a)
            if not m: print('UNP',a[:100]); continue
            k=(int(m.group(4)),m.group(5))
            per.setdefault(k,collections.Counter())[m.group(7)]+=1
            if 'little' in m.group(9) or 'pinky' in m.group(9): per[k]['little in']+=1
        print('   antes with a step in:',len(per))
        for k,v in list(per.items())[:6]: print('     ',k,dict(v))
        tot=collections.Counter()
        for v in per.values(): tot.update(v)
        print('   antes total by part:',dict(tot))
        # places of the stacks named in ante/worst lines
        xs=[];
        for a in c['ante']+c['worst']:
            m=re.search(r'in (stack\.\w+\.\d+) at \[([-\d.]+),([-\d.]+),([-\d.]+)\]',a)
            if m: xs.append((m.group(1),float(m.group(2)),float(m.group(3)),float(m.group(4))))
        if xs:
            print('   deepest-stack places: x %.1f..%.1f, y %.1f..%.1f, z %.1f..%.1f; names by owner'%(min(x[1] for x in xs),max(x[1] for x in xs),min(x[2] for x in xs),max(x[2] for x in xs),min(x[3] for x in xs),max(x[3] for x in xs)),dict(collections.Counter(x[0].split('.')[1] for x in xs)))
