import sys,re
def read(paths):
    tot=0; byc={}; bys={}; far={}; big=(0,'')
    for p in paths:
        for l in open(p,errors='replace'):
            l=re.sub(r'\x1b\[[0-9;]*m','',l)
            m=re.match(r'SEEDS8 seed (\d+) \| cutter (\d+) (.*?) \| over the bar (\d+) \| furthest over own: R (.*?); L (.*?) \| largest: R (.*?); L (.*?)( \||$)',l)
            if not m: continue
            seed=int(m.group(1)); c=int(m.group(2))+1; n=int(m.group(4))
            tot+=n
            if n: byc[c]=byc.get(c,0)+n; bys[seed]=bys.get(seed,0)+n
            for h,txt in (('R',m.group(5)),('L',m.group(6))):
                ov=float(re.search(r'([\d.]+) over',txt).group(1))
                if h not in far or ov>far[h][0]: far[h]=(ov,c,seed)
            for h,txt in (('R',m.group(7)),('L',m.group(8))):
                mm=float(re.search(r'hand_. ([\d.]+) mm',txt).group(1)); own=float(re.search(r'own ([\d.]+)',txt).group(1))
                if mm>big[0]: big=(mm,'hand_%s cutter %d seed %d own %.1f'%(h,c,seed,own))
    return tot,byc,bys,far,big
name=sys.argv[1]
tot,byc,bys,far,big=read(sys.argv[2:])
print('%s | over %d | by cutter %s | by seed %s | furthest over own L %.1f (cutter %d seed %d) R %.1f (cutter %d seed %d) | largest step %.1f mm (%s)'%(name,tot,dict(sorted(byc.items())) or '-',dict(sorted(bys.items())) or '-',far['L'][0],far['L'][1],far['L'][2],far['R'][0],far['R'][1],far['R'][2],big[0],big[1]))
