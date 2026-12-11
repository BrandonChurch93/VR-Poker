import re,os
def g(p,s,d='-'):
    m=re.search(p,s); return m.group(1) if m else d
def rd(p):
    if not os.path.exists(p): return None
    s=open(p).read()
    tier,n=re.search(r'(rough|film)\.seed(\d+)',p).groups(); n=int(n)
    a=g(r"KEYS' PART %s, seed %d: (.*)"%(tier,n),s,'')
    marks={}
    for l in s.split('\n'):
        m=re.match(r'^\s*(✓|×) .*seed \d+: (no tick|\(f\)|\(j\)|\(h\)|\(i\))',l)
        if m: marks[m.group(2)]='G' if m.group(1)=='✓' else 'R'
    fails=[re.sub(r': expected.*','',x) for x in re.findall(r'AssertionError: (.*)',s)]
    since=g(r'"take the keys" (\d+) to',a); st=g(r"his hold's largest step [\d.]+ mm at tick (\d+)",a)
    return dict(marks=marks,stop=(fails[0][:3] if fails and marks.get('no tick')=='R' else ''),far=g(r'of them with his hold over 30 mm from them (\d+)',a),touch=g(r'at the touch his hold ([\d.]+) mm',a),
      step=g(r"his hold's largest step ([\d.]+) mm",a),sage=(str(int(st)-int(since)) if st!='-' and since!='-' else '-'),
      f=g(r'\(f\) bone-ticks under the top of his money (\d+)',s),gg=g(r'\(g\)[^\n]*?point-ticks inside a piece (\d+)',s),
      j=g(r'\(j\) the hand.s drawn points \d+; point-ticks inside a piece (\d+)',s),
      h=g(r"the joint's largest step in a tick ([\d.]+) mm",s),hage=g(r"the joint's largest step in a tick [\d.]+ mm \(age (\d+)\)",s),hn=g(r'over 60 mm on (\d+) ticks',s),
      i=g(r'edge \(600 mm\) on (\d+) ticks',s),ilow=g(r'the lowest ([\d.]+) mm under',s,'0'),read=g(r"HIS RIGHT ELBOW \(i\)[^\n]*?(\d+) ticks read",s))
def today(tier,n):
    for p in ('/dev/shm/b6290/o/r.today.%s.seed%d.txt'%(tier,n),'/dev/shm/b6262/o/r.today.%s.seed%d.txt'%(tier,n),'/dev/shm/b6262/o/r1.today.%s.seed%d.txt'%(tier,n),'/dev/shm/b6262/i/i.%s.seed%d.txt'%(tier,n)):
        r=rd(p)
        if r: return r
def cell(r,k): return '-' if r is None or r.get(k) in (None,'-') else r[k]
def mk(r,k): return '-' if r is None else r['marks'].get(k,'-')
N=[21,26,28,13,3,7,11,12,14,16,27,29]
if __name__=='__main__':
  for tier in ('rough','film'):
    print('\n%s. Each cell: today -> trial. Tests: G green, R red, - not read.'%tier.upper())
    print('| night | (a)-(e) test, first stop | hold from keys at touch, mm | (d) hold\'s largest step, mm (age) | (f)+(g) test: (f), (g) | (j) test: points | (h) test: largest step, mm (age); ticks over 60 | (i) test: ticks under, lowest mm under | ticks read by (h), (i) |')
    print('|---|---|---|---|---|---|---|---|---|')
    for n in N:
        t=today(tier,n); x=rd('/dev/shm/b6290/o/r.trial.%s.seed%d.txt'%(tier,n))
        if x is None: continue
        c=lambda k: '%s -> %s'%(cell(t,k),cell(x,k))
        print('| %d | %s %s -> %s %s | %s | %s (%s) -> %s (%s) | %s -> %s: %s, %s | %s -> %s: %s | %s -> %s: %s (%s) -> %s (%s); %s | %s -> %s: %s, %s -> %s, %s | %s |'%(n,mk(t,'no tick'),cell(t,'stop'),mk(x,'no tick'),x['stop'],c('touch'),cell(t,'step'),cell(t,'sage'),x['step'],x['sage'],mk(t,'(f)'),mk(x,'(f)'),c('f'),c('gg'),mk(t,'(j)'),mk(x,'(j)'),c('j'),mk(t,'(h)'),mk(x,'(h)'),cell(t,'h'),cell(t,'hage'),x['h'],x['hage'],c('hn'),mk(t,'(i)'),mk(x,'(i)'),cell(t,'i'),cell(t,'ilow'),x['i'],x['ilow'],x['read']))
