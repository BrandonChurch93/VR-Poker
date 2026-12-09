import re,sys
for f in sys.argv[1:]:
    t=re.sub(r'\x1b\[[0-9;]*m','',open(f).read())
    print(f.split('/')[-1])
    for l in t.split('\n'):
        if not l.startswith('ZZ'): continue
        m=re.match(r'ZZ seed (\d+) \(([^)]*)\) read (\d): worst ([\d.]+) at (\d+);',l)
        g=re.search(r'goal tick \d+: step ([\d.]+) ms, stepLetGoRest [\d.]+ \(([^)]*)\)',l)
        w=re.search(r'way tick \d+: step ([\d.]+) ms, stepLetGoRest [\d.]+ \(([^)]*)\), the step\'s other parts ([\d.]+), control after ([\d.]+)',l)
        v=re.search(r'leave tick \d+: step ([\d.]+) ms, stepLetGoRest [\d.]+ \(([^)]*)\)',l)
        o=re.search(r'the other 197 ticks: middle ([\d.]+), worst ([\d.]+) at (\d+) \(stepLetGoRest ([\d.]+), control after ([\d.]+)\)',l)
        c=re.search(r'control middle ([\d.]+), worst ([\d.]+), over 2.0 (\d+)',l)
        def part(s,n):
            x=re.search(n+r' ([\d.]+)',s); return x.group(1) if x else '-'
        kb=re.findall(r'; KB: step (-?\d+), ([^|]*?)(?= \||$)',l)
        print(f"{m.group(1):>4} {m.group(2):<10} r{m.group(3)} worst {m.group(4):>6}@{m.group(5):<3} goal {g.group(1)} (goalOf {part(g.group(2),'goalOf')}, stamp {part(g.group(2),'stampOf')}) way {w.group(1)} (search {part(w.group(2),'slideHomeOf')}, other {w.group(3)}) leave {v.group(1)} (lifted {part(v.group(2),'liftedWay')}) others mid {o.group(1)} worst {o.group(2)}@{o.group(3)} (ctl after {o.group(5)}) ctl mid {c.group(1)} worst {c.group(2)} over {c.group(3)}" + (f" KB {kb}" if kb else ""))
