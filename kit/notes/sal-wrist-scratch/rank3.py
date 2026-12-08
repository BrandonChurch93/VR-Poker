import sys,re,collections
g=collections.defaultdict(list)
for l in open(sys.argv[1],errors='replace'):
    l=re.sub(r'\x1b\[[0-9;]*m','',l)
    m=re.match(r'\s*NEAR seed (\d+) cutter (\d+) sal\.action\.sip\.(\d) cut at step (\d+), hand_(.) ([\d.]+) mm \(own ([\d.]+)\), (\d+) after, ([\d.]+) over',l)
    if not m: continue
    seed,ci,sip,cut,h,mm,own,after,ov=int(m[1]),int(m[2]),int(m[3]),int(m[4]),m[5],float(m[6]),float(m[7]),int(m[8]),float(m[9])
    g[(sip,h,cut+after)].append((ov,mm,own,seed,ci+1,cut,after))
fam=collections.defaultdict(list); rest=[]
for k,v in g.items():
    v.sort(reverse=True)
    if k[1]=='R' and v[0][2]<1.0 and k[2]>13 or (k[1]=='R' and v[0][2]<1.0 and v[0][5]>8): fam[k[0]].append((v[0][0],k,v))
    else: rest.append((v[0][0],k,v))
for sip in sorted(fam):
    f=sorted(fam[sip],reverse=True)
    vals=collections.Counter(round(x[0],1) for x in f)
    print('walk family sip.%d hand_R, cutter\'s own under 1 mm: %d sip steps, %d prints; furthest %.1f (cut at %d, %d after, seed %d, cutter %d); values %s'%(sip,len(f),sum(len(x[2]) for x in f),f[0][0],f[0][2][0][5],f[0][2][0][6],f[0][2][0][3],f[0][2][0][4],' '.join('%.1f x%d'%(a,b) for a,b in sorted(vals.items(),reverse=True)[:8])))
rest.sort(reverse=True)
print(len(rest),'other groups')
for ov,k,v in rest[:int(sys.argv[2])]:
    t=v[0]; cs=sorted(set(x[4] for x in v)); ss=sorted(set(x[3] for x in v)); cuts=sorted(set(x[5] for x in v))
    print('%.1f | sip.%d hand_%s, sip step %d | cut at %d, %d after, %.1f mm own %.1f, seed %d, cutter %d | %d prints, cuts %s, cutters %s, seeds %s'%(ov,k[0],k[1],k[2],t[5],t[6],t[1],t[2],t[3],t[4],len(v),','.join(map(str,cuts)),','.join(map(str,cs)) if len(cs)<11 else 'all 11','all ten' if len(ss)==10 else ','.join(map(str,ss))))
