import sys,re,collections
g=collections.defaultdict(list)
for l in open(sys.argv[1],errors='replace'):
    l=re.sub(r'\x1b\[[0-9;]*m','',l)
    m=re.match(r'\s*NEAR seed (\d+) cutter (\d+) sal\.action\.sip\.(\d) cut at step (\d+), hand_(.) ([\d.]+) mm \(own ([\d.]+)\), (\d+) after, ([\d.]+) over',l)
    if not m: continue
    seed,ci,sip,cut,h,mm,own,after,ov=int(m[1]),int(m[2]),int(m[3]),int(m[4]),m[5],float(m[6]),float(m[7]),int(m[8]),float(m[9])
    g[(sip,h,cut+after)].append((ov,mm,own,seed,ci+1,cut,after))
rows=sorted(((max(v)[0],k,sorted(v,reverse=True)) for k,v in g.items()),reverse=True)
print(len(g),'different (sip, hand, sip step reached) groups')
for ov,k,v in rows[:int(sys.argv[2])]:
    cuts=sorted(set(x[5] for x in v)); cs=sorted(set(x[4] for x in v)); ss=sorted(set(x[3] for x in v))
    t=v[0]
    print('%.1f | sip.%d hand_%s at the sip\'s step %d | furthest: cut at %d, %d after, %.1f mm own %.1f, seed %d, cutter %d | %d prints, cuts %d..%d (%d), cutters %s, seeds %s'%(ov,k[0],k[1],k[2],t[5],t[6],t[1],t[2],t[3],t[4],len(v),cuts[0],cuts[-1],len(cuts),','.join(map(str,cs)) if len(cs)<11 else 'all 11','all ten' if len(ss)==10 else ','.join(map(str,ss))))
