import csv,collections,sys
def rd(p):
    d=collections.defaultdict(lambda:[0,0.0])
    for r in csv.DictReader(open(p),delimiter='\t'):
        k=(r['man'],r['hand'],r['clip'].split('.action.')[-1] + (' (going over)' if r['going_over'] else ''))
        d[k][0]+=int(r['ticks_over_60mm']); 
        if int(r['ticks_over_60mm'])>0: d[k][1]=max(d[k][1],float(r['most_mm']))
    return d
b=rd(sys.argv[1]); a=rd(sys.argv[2])
for man,hand in (('Vince','R'),('Vince','L'),('Donnie','R'),('Donnie','L')):
    ks=sorted({k for k in list(a)+list(b) if k[0]==man and k[1]==hand})
    tb=sum(b[k][0] for k in ks); ta=sum(a[k][0] for k in ks)
    print(f"{man} {hand}: ticks with a wrist step over 60 mm {tb} -> {ta} ({'+' if ta>=tb else ''}{ta-tb}); longest {max([b[k][1] for k in ks]+[0]):.1f} -> {max([a[k][1] for k in ks]+[0]):.1f} mm")
    rows=[(a[k][0]-b[k][0],k) for k in ks if a[k][0]!=b[k][0]]
    for dlt,k in sorted(rows,key=lambda x:-x[0]):
        print(f"    {k[2]}: {b[k][0]} -> {a[k][0]} ({'+' if dlt>0 else ''}{dlt}); longest {b[k][1]:.1f} -> {a[k][1]:.1f} mm")
