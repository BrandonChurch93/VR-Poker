import json
d=json.load(open('out/work/vince_head/export.json'))
for k in ('film','rough'): print(k, d[k]['bytes'], d[k]['points_all'], d[k]['shapes_in_file'])
for k in ('throughFilm','throughRough'):
    t=d[k]; r=t[0]; print(k,'rest',[r[p]['points'] for p in ('teeth_upper','teeth_lower','tongue')],'shapes with cases',sum(1 for x in t[1:] if x['points']>0),'of',len(t)-1)
