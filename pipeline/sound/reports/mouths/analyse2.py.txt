import json,sys,statistics
EPS=0.3; MIN_MOVE=1.0; NEAR=0.134
def runs(T,O):
    # change points: (tick index, value) each time the drawn opening differs from the last kept value by more than EPS
    pts=[(0,O[0])]
    for k in range(1,len(O)):
        if abs(O[k]-pts[-1][1])>EPS: pts.append((k,O[k]))
    ons=[];offs=[]  # onset: index of the first sample of a rising run; closing end: index of the first sample at the bottom of a falling run
    j=1
    while j<len(pts):
        up=pts[j][1]>pts[j-1][1]; j0=j
        while j+1<len(pts) and ((pts[j+1][1]>pts[j][1])==up): j+=1
        move=abs(pts[j][1]-pts[j0-1][1])
        if move>=MIN_MOVE:
            if up: ons.append((pts[j0][0],pts[j0-1][1],pts[j][1]))
            else: offs.append((pts[j][0],pts[j0-1][1],pts[j][1]))
        j+=1
    return ons,offs
def analyse(path):
    d=json.load(open(path)); out=[]
    for r in d['rows']:
        base=dict(row=r['lineId'],speaker=r['speaker'])
        if not r['words'] or r['soundTick'] is None or not r['perfWords'] or len(r['perfWords'])!=len(r['words']):
            out.append(dict(base,note='no word times in the sound row' if not r['words'] else 'no sound event or word counts differ')); continue
        S=r['soundTick']; L=r['startTick']; c=r['curve']; T=[x[0] for x in c]; O=[x[1] for x in c]
        ons,offs=runs(T,O)
        ts=lambda k:(T[k]-S)/60.0   # seconds after the sound's start
        for i,(w,pw) in enumerate(zip(r['words'],r['perfWords'])):
            a=pw[0]/60+(L-S)/60; b=pw[1]/60+(L-S)/60   # the mouth's own word, as the file was made, after the sound's start
            row=dict(base,i=i,w=w['w'],s=w['start'],e=w['end'],madeStart=round(a,3),madeEnd=round(b,3),dMadeStart=round(a-w['start'],3),dMadeEnd=round(b-w['end'],3))
            cand=[(abs(ts(k)-a),k) for k,_,_ in ons if abs(ts(k)-a)<=NEAR+1e-9]
            if cand: k=min(cand)[1]; row['start']=round(ts(k),3); row['dStart']=round(ts(k)-w['start'],3)
            cand=[(abs(ts(k)-b),k) for k,_,_ in offs if abs(ts(k)-b)<=NEAR+1e-9]
            if cand: k=min(cand)[1]; row['end']=round(ts(k),3); row['dEnd']=round(ts(k)-w['end'],3)
            out.append(row)
    return out,d
if __name__=='__main__':
    res={}
    for name,path in (('peanut','/tmp/look/mouth/peanut.curves.json'),('hand','/tmp/look/mouth/hand.curves.json')):
        rows,d=analyse(path); res[name]=rows
        ws=[r for r in rows if 'w' in r]
        ds=[r['dStart'] for r in ws if 'dStart' in r]; de=[r['dEnd'] for r in ws if 'dEnd' in r]
        print(name,'rows',len(d['rows']),'words',len(ws),'| start read on',len(ds),'median %.3f'%statistics.median(ds),'late>0.08',sum(1 for x in ds if x>0.08),'early<-0.12',sum(1 for x in ds if x<-0.12),'| end read on',len(de),'median %.3f'%statistics.median(de),'late>0.08',sum(1 for x in de if x>0.08),'early<-0.12',sum(1 for x in de if x<-0.12))
        dm=[r['dMadeStart'] for r in ws]; dme=[r['dMadeEnd'] for r in ws]
        print('   as made: start median %.3f'%statistics.median(dm),'late>0.08',sum(1 for x in dm if x>0.08),'early<-0.12',sum(1 for x in dm if x<-0.12),'| end median %.3f'%statistics.median(dme),'late>0.08',sum(1 for x in dme if x>0.08),'early<-0.12',sum(1 for x in dme if x<-0.12))
        print('   notes',[(r['row'],r['note']) for r in rows if 'note' in r])
        if len(sys.argv)>1:
            for r in ws:
                if r['row']==sys.argv[1]: print('  ',r['i'],r['w'],r['s'],r['e'],'made',r['madeStart'],r['madeEnd'],'start',r.get('start'),r.get('dStart'),'end',r.get('end'),r.get('dEnd'))
    json.dump(res,open('/tmp/look/mouth/words2.json','w'))
