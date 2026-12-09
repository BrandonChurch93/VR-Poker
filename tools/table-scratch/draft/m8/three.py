import re,glob
lo={};hi={};nl=0;nh=0;alls=[]
for f in sorted(glob.glob('/tmp/draft/m8/three/t*.txt')):
    t=open(f).read()
    m=re.search(r'all ([\d.]+) MB',t)
    if not m: continue
    a=float(m.group(1)); alls.append(a)
    fr={}
    for mm in re.finditer(r'^\s+([\d.]+) MB (.+)$',t,re.M):
        if 'CALLER' in mm.group(0): continue
        fr[mm.group(2).strip()]=float(mm.group(1))
    tgt=hi if a>12.6 else lo
    if a>12.6: nh+=1
    else: nl+=1
    for k,v in fr.items(): tgt.setdefault(k,[]).append(v)
print('reads',len(alls),'high',nh,'low',nl,'low range',min(x for x in alls if x<=12.6),max(x for x in alls if x<=12.6),'high',sorted(x for x in alls if x>12.6))
keys=set(lo)|set(hi)
rows=[]
for k in keys:
    l=lo.get(k,[]);h=hi.get(k,[])
    lm=sum(l)/nl if nl else 0; hm=sum(h)/nh if nh else 0
    rows.append((hm-lm,k,lm,hm,min(h) if h else 0,max(h) if h else 0, max(l) if l else 0, len(h)))
for r in sorted(rows,reverse=True)[:8]: print('%+.2f %-34s low mean %.2f (max %.2f) high mean %.2f (%.2f..%.2f in %d)'%(r[0],r[1],r[2],r[6],r[3],r[4],r[5],r[7]))
