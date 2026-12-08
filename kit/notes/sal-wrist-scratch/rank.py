import sys,re,collections
g=collections.defaultdict(list)
for l in open(sys.argv[1],errors='replace'):
    l=re.sub(r'\x1b\[[0-9;]*m','',l)
    m=re.match(r'\s*NEAR seed (\d+) cutter (\d+) sal\.action\.sip\.(\d) cut at step (\d+), hand_(.) ([\d.]+) mm \(own ([\d.]+)\), (\d+) after, ([\d.]+) over',l)
    if not m: continue
    seed,ci,sip,cut,h,mm,own,after,ov=int(m[1]),int(m[2]),int(m[3]),int(m[4]),m[5],float(m[6]),float(m[7]),int(m[8]),float(m[9])
    g[(sip,cut,h,after)].append((ov,mm,own,seed,ci))
rows=[]
for k,v in g.items():
    v.sort(reverse=True)
    rows.append((v[0][0],k,v))
rows.sort(reverse=True)
print(len(g),'different steps over 45 beyond own;', sum(len(v) for v in g.values()),'prints')
N=int(sys.argv[2]) if len(sys.argv)>2 else 16
for ov,k,v in rows[:N]:
    cs=sorted(set(x[4]+1 for x in v)); ss=sorted(set(x[3] for x in v))
    print('%.1f over | sip.%d cut at %d, hand_%s, %d after | furthest: %.1f mm own %.1f, seed %d, cutter %d | %d pairs, least %.1f | cutters %s | seeds %s'%(ov,k[0],k[1],k[2],k[3],v[0][1],v[0][2],v[0][3],v[0][4]+1,len(v),v[-1][0],','.join(map(str,cs)) if len(cs)<11 else 'all 11', ','.join(map(str,ss)) if len(ss)<10 else 'all ten'))
