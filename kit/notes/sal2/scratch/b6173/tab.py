import re
def row(f):
    x=open(f).read()
    def g(p):
        m=re.search(p,x); return m.group(1) if m else 'none'
    return dict(any=g(r'any skin of the hand ([0-9.-]+) mm'), anyb=g(r'any skin of the hand [0-9.-]+ mm \(([a-z0-9_A-Z]+)'), fing=g(r"\(m1\).*?fingers' skin ([0-9.-]+) mm"),
      under=g(r'\(m3\).*under the felt (\d+)'), lowpt=g(r'lowest drawn point of the hand ([0-9.-]+) mm'), lowb=g(r'lowest drawn point of the hand [0-9.-]+ mm over the felt \(([a-z0-9_A-Z]+)'),
      ho=g(r'\(p1\).*?: ([0-9.-]+) mm in height'), hf=g(r'\(p1\).*?in height, ([0-9.-]+) mm flat'),
      runs=g(r'\(l0\).*was run ([0-9.]+) time'), lift=g(r'\(l3\).*?before: ([0-9.-]+) mm in height'),
      box=g(r'\(g1\).*no bar\): (\d+)'), deep=g(r'\(g1\).*the deepest ([0-9.-]+) mm'))
out=["| read | tier | night | the lift's line run | the lift in height | the hold as drawn: over its aim / flat off | any skin to the mesh (bone) | fingers to the mesh | points under the felt | the lowest drawn point over the felt (bone) | points in the metal's box, the deepest |","|---|---|---|---|---|---|---|---|---|---|---|"]
for r,name in (('pinch.1','R1 pinch, carrying 1'),('flat.1','R2 flat, carrying 1'),('pinch.0','R3 pinch, carrying 0')):
    for t in ('rough','film'):
        for s in (3,7,11,12):
            try: d=row(f'/dev/shm/b6173/{r}/l.{t}.seed{s}.txt')
            except Exception as e: out.append(f"| {name} | {t} | {s} | NOT READ |"); continue
            out.append(f"| {name} | {t} | {s} | {d['runs']} | {d['lift']} | {d['ho']} / {d['hf']} | {d['any']} ({d['anyb']}) | {d['fing']} | {d['under']} | {d['lowpt']} ({d['lowb']}) | {d['box']}, {d['deep']} |")
open('/tmp/k/b6173/table.md','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
