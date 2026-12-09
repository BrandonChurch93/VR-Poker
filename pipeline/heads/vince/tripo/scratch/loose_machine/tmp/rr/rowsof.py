import json,sys,glob
O='/tmp/vh/rr/out/'
def one(pat):
    f=sorted(glob.glob(O+pat)); return json.load(open(f[-1])) if f else None
for n in sys.argv[1:]:
    print('==',n)
    d=one('opening_row.*.%s.onf4a01da7.record.json'%n)
    if d:
        for t in ('film','rough'):
            x=d['tiers'][t]; print('  opening',t,x['heightAtTheUpperRowsMiddlePx'],'of',x['widthPx'],'= %.4f'%(x['heightAtTheUpperRowsMiddlePx']/x['widthPx']),'met',d['met'][t],'commit',d['commit'][:8],d['changes'])
    d=one('upper_lip_row.*.%s.onf4a01da7.record.json'%n)
    if d:
        for t in ('film','rough'):
            x=d['tiers'][t]; print('  upper lip',t,{k:x[k] for k in ('share','columnsWithASeam','seamPx','leastLumInTheBand','columnsWithAPxUnderLum25InTheBand','columnsWithTheUpperRow')},d['changes'])
    d=one('far_band_row.*.%s.onf4a01da7.laugh.record.json'%n)
    if d:
        for t in ('film','rough'):
            x=d['stills']['theLaughsStill'][t]; print('  far band',t,{k:v for k,v in x.items() if not isinstance(v,(list,dict))},d['changes'])
    d=one('lip_crest_lit.*.%s.onf4a01da7.record.json'%n)
    if d:
        for t in ('film','rough'):
            x=d['rows'][t]; print('  folds',t,{k:(v.get('skinPx'),v.get('litOverLum')) for k,v in x.items() if isinstance(v,dict)},d['changes'])
    for L in ('','40'):
        try:
            s=open('/tmp/vh/rr/darkline%s.f4a.%s.film.txt'%(L,n)).read().split('\n'); print('  dark line',L or '60',s[1]); print('     ',[l.strip() for l in s if 'skin before the line  ' in l and 'px (' in l])
        except Exception as e: print('  no darkline',e)
