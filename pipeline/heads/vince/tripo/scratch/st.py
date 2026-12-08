import json,sys
g=json.load(open('out/work/vince_head/geometry.json'))
def find(o,key):
    if isinstance(o,dict):
        if key in o: return o[key]
        for v in o.values():
            r=find(v,key)
            if r is not None: return r
st=find(g,'stretch')
for r in st:
    if r['shape'] in sys.argv[1:]: print(r['shape'],'p99',r.get('stretch_p99'),'max',r.get('stretch_max'),'squeeze p01',r.get('squeeze_p01'),'farthest mm',r.get('farthest_mm'))
