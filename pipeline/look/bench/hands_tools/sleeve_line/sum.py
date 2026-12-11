import re,collections,sys,json
def load(f):
    rows=[]
    for ln in open(f,errors='replace'):
        m=re.match(r'SLEEVE (\w+) (\w+) (\d+): way ([a-z ]+); (held on tick (\d+)|never held in \d+ ticks); read (\d+) ticks; the line to glass.You: (.*?); to the whiskey bottle \((\S+)\): (.*?); to the nearest other thing (\S+): (.*)$',ln)
        if not m:
            if ln.startswith('SLEEVE ') and not ln.startswith('SLEEVE SUM'): print('unparsed',ln[:100])
            continue
        def p(s):
            a=re.match(r'least (-?[\d.]+) mm on tick (\d+), ([\d.]+) mm from the wrist(, it moved on tick (\d+) and is not read after|, it did not move)',s)
            if not a: return None
            return dict(least=float(a.group(1)),tick=int(a.group(2)),along=float(a.group(3)),moved=int(a.group(5)) if a.group(5) else None)
        rows.append(dict(order=m.group(1),hand=m.group(2),seed=int(m.group(3)),way=m.group(4),held=int(m.group(6)) if m.group(6) else None,glass=p(m.group(8)),bottle=p(m.group(10)),other=m.group(11),o=p(m.group(12))))
    return rows
for tree in sys.argv[1:]:
    r=load(f'sleeve.{tree}.txt'); print('TREE',tree,'starts',len(r))
    for hand in ('right','left'):
        H=[x for x in r if x['hand']==hand]
        for way in sorted(set(x['way'] for x in H)):
            W=[x for x in H if x['way']==way]
            ins=[x for x in W if x['glass'] and x['glass']['least']<=0]
            near=[x for x in W if x['glass'] and x['glass']['least']<=40]
            mv=[x for x in W if x['glass'] and x['glass']['moved'] is not None]
            both=[x for x in ins if x['glass']['moved'] is not None]
            neither=[x for x in W if not (x['glass'] and (x['glass']['least']<=0 or x['glass']['moved'] is not None))]
            print(f' {hand} hand, way {way}: {len(W)} starts; the line inside glass.You in {len(ins)}'+(f" ({min(x['glass']['least'] for x in ins)} to {max(x['glass']['least'] for x in ins)} mm, {min(x['glass']['along'] for x in ins):.0f} to {max(x['glass']['along'] for x in ins):.0f} mm from the wrist; least before the hold in {sum(1 for x in ins if x['held'] and x['glass']['tick']<x['held'])}, at or after it in {sum(1 for x in ins if x['held'] and x['glass']['tick']>=x['held'])}, never held {sum(1 for x in ins if not x['held'])})" if ins else '')+f"; within 40 mm in {len(near)}; glass.You moved in {len(mv)} (inside before it moved in {len(both)}); neither inside nor moved in {len(neither)}"+(f" (least {min(x['glass']['least'] for x in neither)} mm)" if neither else ''))
            bi=[x for x in W if x['bottle'] and x['bottle']['least']<=0]; bn=[x for x in W if x['bottle'] and x['bottle']['least']<=40]; bm=[x for x in W if x['bottle'] and x['bottle']['moved'] is not None]
            print(f"   whiskey bottle: inside in {len(bi)}, within 40 mm in {len(bn)}, least {min(x['bottle']['least'] for x in W if x['bottle'])} mm, moved in {len(bm)}; another thing: inside in {sum(1 for x in W if x['o'] and x['o']['least']<=0)}, least {min([x['o']['least'] for x in W if x['o']] or [None])} mm ({dict(collections.Counter(x['other'] for x in W))})")
            byo=collections.OrderedDict()
            for x in W: byo.setdefault(x['order'],[0,0,0]); byo[x['order']][0]+=1; byo[x['order']][1]+= bool(x['glass'] and x['glass']['least']<=0); byo[x['order']][2]+= bool(x['glass'] and x['glass']['moved'] is not None)
            print('   by order (starts, inside, glass moved):',dict(byo))
