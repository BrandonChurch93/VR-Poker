# compare.py: the cloth read at the lead's places (the batch prints of placescloth.print.mts) set against the
# forecast pushed before it (unit_forecast.txt), by the rule written in that forecast's third line. BY RECORD.
import re,glob,collections,sys
ID={'glass.You':'glass.You','whiskey_bottle':'whiskey_bottle','ashtray#1[-0.152, 0.182]':'ashtray','die#1[0.088, 0.158]':'dice.0','die#2[0.131, 0.145]':'dice.1','keys#1[-0.39, 0.2]':'keys','roll#1[-0.172, 0.292]':'roll.You.0'}
fc={}
for l in open('/tmp/wp/fo49/unit_forecast.txt'):
    m=re.match(r'UNIT (\w+) (\d+) (\w+) \[',l)
    if not m: continue
    w={}
    for n,word in re.findall(r'(glass\.You|whiskey_bottle|\w+#\d+\[[^\]]*\]) (INSIDE|OUT|OPEN) \(',l):
        if n not in ID: print('NO ID FOR',n); continue
        w[ID[n]]=word
    fc[(m[1],int(m[2]),m[3])]={'w':w,'held':'HELD to its own side' in l}
starts=collections.defaultdict(list); out=collections.Counter(); ids=set(); files=sorted(glob.glob('/tmp/wp/fo44/placescloth.ad2d9f1e.b*.txt')); ctl=[]; ends=[]
for f in files:
    for l in open(f,errors='replace'):
        if l.startswith('PLACESCLOTH CONTROLS'): ctl.append(l.strip())
        if l.startswith('PLACESCLOTH BATCH ENDS'): ends.append(l.strip())
        m=re.match(r'PLACESCLOTH (\w+) place (\d+) (\w+) (\d+): (.*)',l)
        if not m: continue
        u=(m[1],int(m[2]),m[3]); t=m[5]
        if t.startswith('COUNTED OUT') or t.startswith('NOT SERVED'): out[u]+=1; continue
        h=re.search(r'; held on tick (\d+); the cloth inside: ',t); hold=int(h[1]) if h else -1
        seg=t.split('the cloth inside: ',1)[1].split('; glass.You: ',1)[0]
        rows={r[0]:(int(r[1]),int(r[2]),int(r[3]),float(r[4])) for r in re.findall(r'(\S+) on (\d+) ticks \((\d+) to (\d+)\), the most under its top ([\d.]+) mm',seg)}
        mv={}
        for n,tk,wh in re.findall(r'(glass\.You|whiskey_bottle): (?:the least way [^,]*, under 14 mm on \d+ of \d+ ticks read|NOT READ on any tick), MOVED on tick (\d+) \(([^;]*);',t): mv[n]=(int(tk),wh)
        tail=t.split('other standing things that MOVED (not read after): ',1)[1]
        for n,tk,wh in re.findall(r'(\S+) on tick (\d+) \(([^;]*);',tail): mv[n]=(int(tk),wh)
        ways={n:float(v) for n,v in re.findall(r'(glass\.You|whiskey_bottle): the least way ([\d.]+) mm',t)}
        ids|=set(rows)|set(mv); starts[u].append(dict(seed=int(m[4]),hold=hold,rows=rows,mv=mv,ways=ways))
tot=collections.Counter(); falls=[]
byth=collections.defaultdict(list); opens=collections.Counter(); wayalone=0; neverheld=0; heldall=0
print('READ SO FAR: %d batch prints, %d units with a start read, %d starts read, %d counted out or not served'%(len(files),len(starts),sum(len(v) for v in starts.values()),sum(out.values())))
print('THING IDS SEEN IN THE PRINTS (the cloth in them, or moved): '+', '.join(sorted(ids)))
for u in fc:
    if u not in starts and not out[u]: continue
    ss=starts.get(u,[]); held=[s for s in ss if s['hold']>=0]; w=fc[u]['w']; said=[]
    for tid in sorted(set(w)|{i for s in ss for i in s['rows']}):
        word=w.get(tid,'OUT')
        judged=[s for s in held if not (tid in s['mv'] and s['mv'][tid][0]<s['hold'])]
        at=[s for s in judged if tid in s['rows'] and s['rows'][tid][2]>=s['hold']]
        wayonly=[s for s in held if tid in s['rows'] and s['rows'][tid][2]<s['hold']]
        never=[s for s in ss if s['hold']<0 and tid in s['rows']]
        if word=='INSIDE': v='NOT JUDGED' if not judged else ('STANDS' if len(at)==len(judged) else 'FALLS')
        elif word=='OUT': v='NOT JUDGED' if not judged else ('STANDS' if not at else 'FALLS')
        else: v='open'
        tot[(word,v)]+=1
        if v=='FALLS': falls.append((u,tid,word,len(at),len(judged)))
        deep=[s['rows'][tid][3] for s in at]
        if at: byth[tid].append('%s %d %s %d of %d (%.2f to %.2f)'%(u[0],u[1],u[2],len(at),len(judged),min(deep),max(deep)))
        wayalone+=len(wayonly)
        if word=='OPEN': opens['all' if judged and len(at)==len(judged) else 'none' if not at else 'some']+=1
        if word!='OUT' or at or wayonly or never: said.append('%s %s %s: in it at or after the hold in %d of %d judged%s; on the way alone in %d; never-held starts with it in %d; moved before the hold in %d'%(tid,word,v,len(at),len(judged),(' (%.2f to %.2f mm under its top)'%(min(deep),max(deep))) if deep else '',len(wayonly),len(never),len(held)-len(judged)))
    nout=sum(1 for t,wd in w.items() if wd=='OUT')
    tot[('OUT','STANDS')]+=19-len(set(w)|{i for s in ss for i in s['rows']})
    gw=[s['ways'].get('glass.You') for s in ss if 'glass.You' in s['ways']]; bw=[s['ways'].get('whiskey_bottle') for s in ss if 'whiskey_bottle' in s['ways']]
    print('UNIT %s %d %s%s: %d read, %d counted out, %d held; %s; the least way over all ticks read: glass.You %s, the bottle %s mm'%(u[0],u[1],u[2],' (forearm HELD to its own side by the sum)' if fc[u]['held'] else '',len(ss),out[u],len(held),'; '.join(said) or 'the cloth in nothing, as forecast',('%.2f to %.2f'%(min(gw),max(gw))) if gw else 'not read',('%.2f to %.2f'%(min(bw),max(bw))) if bw else 'not read'))
print('WORDS JUDGED SO FAR: INSIDE stands %d, falls %d, not judged %d; OUT stands %d, falls %d, not judged %d; OPEN %d'%(tot[('INSIDE','STANDS')],tot[('INSIDE','FALLS')],tot[('INSIDE','NOT JUDGED')],tot[('OUT','STANDS')],tot[('OUT','FALLS')],tot[('OUT','NOT JUDGED')],tot[('OPEN','open')]))
print('OPEN WORDS: the cloth in the thing at or after the hold in every judged start at %d, in none at %d, in some at %d'%(opens['all'],opens['none'],opens['some']))
print('STARTS: read %d, held %d, never held %d, counted out or not served %d; thing-starts with the cloth in a thing on the way alone (out of it at the hold) %d'%(sum(len(v) for v in starts.values()),sum(1 for v in starts.values() for s in v if s['hold']>=0),sum(1 for v in starts.values() for s in v if s['hold']<0),sum(out.values()),wayalone))
for tid in sorted(byth): print('IN %s at or after the hold (starts of judged; mm under its top): %s'%(tid,'; '.join(byth[tid])))
mvd=collections.defaultdict(lambda:[0,0,[]])
for u,ss in starts.items():
    for s in ss:
        for n,(tk,wh) in s['mv'].items():
            k=(u,n); mvd[k][0]+=1; mvd[k][1]+=1 if (s['hold']>=0 and tk<s['hold']) else 0
for (u,n),v in sorted(mvd.items()): print('MOVED: %s at %s %d %s in %d starts (before the hold in %d)'%(n,u[0],u[1],u[2],v[0],v[1]))
if not mvd: print('MOVED: no standing thing in any start read')
for f in falls: print('FALLEN: %s %d %s, %s forecast %s: in it at or after the hold in %d of %d judged'%(f[0][0],f[0][1],f[0][2],f[1],f[2],f[3],f[4]))
for l in ctl+ends: print(l[:400])
