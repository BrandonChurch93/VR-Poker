import sys,collections
def load(p):
    d=collections.defaultdict(list)
    for l in open(p):
        r=l.rstrip('\n').split('\t')
        # key: caller file-insensitive order: group by (kind is result) -> use per-file sequence: caller + n not unique across files; use full tail
        d[None].append(r)
    return d[None]
a=load(sys.argv[1]); b=load(sys.argv[2])
print(len(a),len(b))
def key(r): return (r[11].split(' way ')[1], r[2], r[4], r[5], r[8])  # way+from+to+r, kind, cells, st, len
ka=collections.Counter(key(r) for r in a); kb=collections.Counter(key(r) for r in b)
print('same multiset of (way, from, to, r, kind, cells, standing, length):', ka==kb, 'only old', sum((ka-kb).values()), 'only new', sum((kb-ka).values()))
for k in list((ka-kb))[:3]: print('OLD', k)
for k in list((kb-ka))[:3]: print('NEW', k)
for n,rows in (('old',a),('new',b)):
    ms=[float(r[3]) for r in rows]
    print(n,'over 2.0:',sum(1 for m in ms if m>2.0),'worst',max(ms),'sum',round(sum(ms),1))
