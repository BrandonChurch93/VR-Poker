# B6723 (5): the 105 files by name in three lists (exit 0, red by a row, not read), each red row beside last night's print on c2ad106d.
import re,os,sys
T='/dev/shm/b6681/t'; L=T+'/l'; P='/tmp/k/b6075'
ansi=re.compile(r'\x1b\[[0-9;]*m')
def rows(p):
    o={}
    for l in open(p):
        a=[x.strip() for x in l.rstrip('\n').split('|')]
        if len(a)>=7: o[a[0]]=a[:3]+[' | '.join(a[3:-3])]+a[-3:]
    return o
now=rows(T+'/rows.txt'); extra=rows(T+'/rows2.txt') if os.path.exists(T+'/rows2.txt') else {}
then=rows(P+'/mended.rows.txt')
def names(p):
    if not os.path.exists(p): return None
    o=[]
    for l in open(p,encoding='utf8',errors='replace'):
        l=ansi.sub('',l)
        m=re.match(r'^\s*(✓|×|↓)\s+\S*\s*(tests/\S+ > .*?)(\s+\d+ ?ms)?\s*$',l)
        if m: o.append((m[1],m[2].strip()))
    return o
def arrows(p):
    if not os.path.exists(p): return None
    return [ansi.sub('',l).strip()[:300] for l in open(p,encoding='utf8',errors='replace') if re.match(r'^\s+→ ',ansi.sub('',l))]
def thenlog(n):
    if n=='scene.sal.keys-part': return '/tmp/k/b6070/whole/kp.mended.log'
    return P+'/l/mended.%s.log'%n
ok=[];red=[];nr=[]
for f,a in now.items():
    e=a[2]
    if e=='exit 0': ok.append(f)
    elif a[3]=='' : nr.append(f)
    else: red.append(f)
out=[]
out.append('B6723 (5): the %d files of the third trial ff957454 by name, in three lists. Each file alone: timeout 2400 npx vitest run <file> --reporter=verbose.'%len(now))
out.append('')
out.append('LIST 1, EXIT 0: %d files (file | project | Tests line | s)'%len(ok))
tot=0
for f in ok:
    a=now[f]; out.append('  %s | %s | %s | %s'%(f,a[1],a[3],a[4]))
out.append('')
out.append('LIST 2, RED BY A ROW: %d files; each red row beside last night\'s print on c2ad106d (B6075c; keys-part: B6070b)'%len(red))
for f in red:
    a=now[f]; n=os.path.basename(f)[:-len('.test.ts')]
    tl=thenlog(n); tn=names(tl); nn=names(L+'/%s.log'%n); ta=arrows(tl); na=arrows(L+'/%s.log'%n)
    th=then.get(f)
    out.append('  %s | %s | %s | %s'%(f,a[1],a[3],a[4]))
    out.append('    last night: %s'%((th[3]+' | '+th[4]) if th else ('22 failed | 6 passed (28) by /tmp/k/b6013/state line 156' if n=='scene.sal.keys-part' else 'NO PRINT')))
    if tn is None: out.append('    last night\'s log: NONE HELD'); td={}
    else: td=dict((b,a_) for a_,b in tn)
    k=0
    for mark,name in nn:
        if mark!='×': continue
        was=td.get(name,'not in that print')
        short=name.split(' > ',1)[1][:230]
        arrow=na[k] if na and k<len(na) else ''
        tarrow=ta[k] if ta and k<len(ta) else ''
        k+=1
        out.append('    RED: %s'%short)
        out.append('      now:        %s'%arrow[:230])
        out.append('      last night: %s; %s'%('red' if was=='×' else ('GREEN' if was=='✓' else was), 'the same line' if arrow==tarrow else tarrow[:230]))
    newred=[nm for mk,nm in nn if mk=='×' and td.get(nm)=='✓']; newgreen=[nm for mk,nm in nn if mk=='✓' and td.get(nm)=='×']
    out.append('    rows red now and green last night: %d; green now and red last night: %d; rows now %d, last night %s'%(len(newred),len(newgreen),len(nn),len(tn) if tn is not None else 'none'))
out.append('')
out.append('LIST 3, NOT READ: %d files'%len(nr))
for f in nr:
    a=now[f]; out.append('  %s | %s | %s | no Tests line | %s | %s'%(f,a[1],a[2],a[4],a[6]))
    if f in extra: b=extra[f]; out.append('    second run, alone: %s | %s | %s | %s'%(b[2],b[3],b[4],b[6]))
out.append('')
# against last night's whole run, file by file
diff=[]
for f,a in now.items():
    th=then.get(f)
    if not th: diff.append('  %s: not in last night\'s 104'%f); continue
    if (a[2]=='exit 0')!=(th[2]=='exit 0') or a[3]!=th[3]: diff.append('  %s: now %s %s; last night %s %s'%(f,a[2],a[3],th[2],th[3]))
out.append('FILES WHOSE EXIT OR TESTS LINE DIFFERS FROM LAST NIGHT\'S ON c2ad106d: %d'%len(diff)); out+=diff
miss=[f for f in then if f not in now]
out.append('FILES OF LAST NIGHT\'S 104 NOT IN THIS RUN: %d %s'%(len(miss),' '.join(miss)))
s=sum(int(a[4].split()[0]) for a in now.values()); out.append('SUM OF THE FILES\' SECONDS: %d; longest: %s'%(s,max(now.values(),key=lambda a:int(a[4].split()[0]))[0]))
open('/dev/shm/b6723/lists.b6723.txt','w').write('\n'.join(out)+'\n'); print(len(ok),len(red),len(nr),len(diff))
