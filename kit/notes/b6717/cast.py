# The first table's cast of the second table's open-measure prints, by sum: the per-hold lines are summed
# again and set against the print's own MAN / SAID / ALL lines. Nothing of the project is run.
import re,sys,collections
def cast(path):
    hold=collections.defaultdict(list); begun=collections.defaultdict(list); man={}; said={}; allline=None
    for l in open(path):
        m=re.match(r'ZZV W OFF (\w+) hold of (\d+), asked to (\d+), ([\w+]+), (\d+) cards, (\d+) looks inside: W farthest ([\d.]+) mm .*?largest turn ([\d.]+) deg; over 0\.01 mm on (\d+) of (\d+) ticks asked; LINE farthest ([\d.]+) mm',l)
        if m: hold[m[1]].append(dict(at=int(m[2]),to=int(m[3]),cards=int(m[5]),looks=int(m[6]),w=float(m[7]),turn=float(m[8]),over=int(m[9]),ticks=int(m[10]),line=float(m[11]))); continue
        m=re.match(r'ZZV LINE BEGUN (\w+) hold of (\d+), asked to (\d+), ([\w+]+), (\d+) cards, (\d+) looks inside: a line of his begun inside on (\d+) of (\d+) ticks asked .*?W farthest ([\d.]+) mm; WL farthest ([\d.]+) mm; LINE farthest ([\d.]+) mm',l)
        if m: begun[m[1]].append(dict(at=int(m[2]),cards=int(m[5]),k=int(m[7]),n=int(m[8]),w=float(m[9]),wl=float(m[10]),line=float(m[11]))); continue
        if l.startswith('ZZV W OFF') or l.startswith('ZZV LINE BEGUN'): print('UNREAD',l[:120])
        m=re.match(r'ZZV MAN seed \d+ (\w+): (\d+) holds .*?\((\d+) card ways; .*? (\d+) / (\d+) / (\d+)\), (\d+) ticks asked',l)
        if m: man[m[1]]=dict(holds=int(m[2]),ways=int(m[3]),l0=int(m[4]),l1=int(m[5]),l2=int(m[6]),ticks=int(m[7])); continue
        m=re.match(r'ZZV MAN seed \d+ (\w+) (W|LINE) .*?farthest(?: from the hold as drawn)? ([\d.]+) mm.*?; over 0\.01 mm on (\d+) of (\d+) ticks asked; largest turn ([\d.]+) deg.*?by looks begun: 0 inside: (\d+) ticks asked, farthest ([\d.]+) mm, over 0\.01 mm (\d+),.*?; 1 inside: (\d+) ticks asked, farthest ([\d.]+) mm, over 0\.01 mm (\d+)',l)
        if m: man[m[1]][m[2]]=dict(far=float(m[3]),over=int(m[4]),turn=float(m[6]),t0=int(m[7]),f0=float(m[8]),o0=int(m[9]),t1=int(m[10]),f1=float(m[11]),o1=int(m[12])); continue
        m=re.match(r'ZZV SAID seed \d+ (\w+): of (\d+) holds asked \((\d+) card ways\), with a line of his BEGUN inside (\d+) \((\d+) card ways\), with a line ended inside and none begun (\d+) .*?the same throughout (\d+)',l)
        if m: said[m[1]]=dict(holds=int(m[2]),begun=int(m[4]),bways=int(m[5]),ended=int(m[6]),same=int(m[7])); continue
        m=re.match(r'ZZV SAID seed \d+ (\w+) (W|WL) .*?SAME: (\d+) ticks asked, farthest ([\d.]+) mm.*?; BEGUN: (\d+) ticks asked, farthest ([\d.]+) mm.*?over 0\.01 mm (\d+); OTHER: (\d+) ticks asked',l)
        if m: said[m[1]][m[2]]=dict(same=int(m[3]),begun=int(m[5]),bfar=float(m[6]),bover=int(m[7]),other=int(m[8])); continue
        if l.startswith('ZZV ALL'): allline=l.strip()[:150]
    print('==',path.split('/')[-1]); print('  ',allline)
    for who in ('Sal','Vince','Donnie'):
        h=hold[who]; b=begun[who]; M=man.get(who,{}); S=said.get(who,{})
        print(' %s: print says %s'%(who,{k:v for k,v in M.items() if not isinstance(v,dict)}))
        print('   per-hold lines: %d holds listed; ticks %d; card ways %d; looks 0/1/2+ %d/%d/%d; ticks at 0 looks %d, at 1 look %d'%(len(h),sum(x['ticks'] for x in h),sum(x['cards'] for x in h),sum(x['looks']==0 for x in h),sum(x['looks']==1 for x in h),sum(x['looks']>1 for x in h),sum(x['ticks'] for x in h if x['looks']==0),sum(x['ticks'] for x in h if x['looks']==1)))
        if h: print('   W: farthest %.3f (hold of %d), ticks over %d, largest turn %.3f; LINE farthest %.3f (hold of %d), holds with LINE over 0.01: %d'%(max(x['w'] for x in h),max(h,key=lambda x:x['w'])['at'],sum(x['over'] for x in h),max(x['turn'] for x in h),max(x['line'] for x in h),max(h,key=lambda x:x['line'])['at'],sum(x['line']>0.01 for x in h)))
        print('   print W %s'%M.get('W')); print('   print LINE %s'%M.get('LINE'))
        if S:
            print('   SAID print %s'%S)
            print('   LINE BEGUN lines: %d holds; card ways %d; ticks begun %d; W farthest %.3f; WL farthest %.3f; holds with WL over 0.01: %d'%(len(b),sum(x['cards'] for x in b),sum(x['k'] for x in b),max([x['w'] for x in b] or [0]),max([x['wl'] for x in b] or [0]),sum(x['wl']>0.01 for x in b)))
            if 'W' in S: print('   SAME+BEGUN+OTHER ticks %d against %d asked'%(S['W']['same']+S['W']['begun']+S['W']['other'],M['ticks']))
    return hold
for p in sys.argv[1:]: cast(p)
