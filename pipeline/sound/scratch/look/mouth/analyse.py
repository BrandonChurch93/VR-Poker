import json,sys,statistics
EPS=0.3   # mm: a change smaller than this is not counted as the mouth moving
MIN_RISE=1.0 # mm: a word whose peak is less than this over the valley before it has no opening of its own
PAD=0.10  # s: the word's peak is looked for from 0.10 s before its sound start to 0.10 s after its sound end
def analyse(path):
    d=json.load(open(path)); out=[]
    for r in d['rows']:
        if not r['words'] or r['soundTick'] is None: 
            out.append(dict(row=r['lineId'],speaker=r['speaker'],note='no word times in the sound row' if not r['words'] else 'no sound event')); continue
        S=r['soundTick']; c=r['curve']; T=[x[0] for x in c]; O=[x[1] for x in c]
        t=lambda k:(T[k]-S)/60.0
        n=len(c)
        def idx(sec):  # first index at or after sec
            for k in range(n):
                if t(k)>=sec-1e-9: return k
            return n-1
        peaks=[]
        for w in r['words']:
            a=idx(w['start']-PAD); b=min(n-1,idx(w['end']+PAD))
            k=max(range(a,b+1),key=lambda k:(O[k],-k)); peaks.append(k)
        for i,w in enumerate(r['words']):
            pk=peaks[i]; lo=peaks[i-1] if i>0 else 0; hi=peaks[i+1] if i+1<len(peaks) else n-1
            row=dict(row=r['lineId'],speaker=r['speaker'],i=i,w=w['w'],s=w['start'],e=w['end'],peakMm=O[pk],peakAt=round(t(pk),3),perfFrom=(r.get('perfTimingFrom')))
            # back to the valley
            k=pk; 
            while k>lo and O[k-1]<=O[k]+EPS and not (O[k-1]<O[k]-EPS and False): 
                # go back while the mouth was no more open than it is now (it was rising or holding)
                if O[k-1]>O[k]+EPS: break
                k-=1
                # stop at a valley: the sample before is more open than this one
                if k>lo and O[k-1]>O[k]+EPS: break
            v=k
            vmin=min(O[v:pk+1]); 
            if O[pk]-vmin<MIN_RISE or (i>0 and pk<=lo):
                row['start']=None; row['why']='no opening of its own (peak %.1f mm, valley %.1f mm)'%(O[pk],vmin)
            else:
                # the valley's value; first sample after the last sample that is within EPS of the valley minimum
                last=max(k2 for k2 in range(v,pk+1) if O[k2]<=vmin+EPS)
                st=last+1
                row['start']=round(t(st),3); row['dStart']=round(t(st)-w['start'],3); row['valleyMm']=vmin
                row['atLimit']= (v==lo and i>0)
            # forward to the valley
            k=pk
            while k<hi and O[k+1]<=O[k]+EPS:
                k+=1
                if k<hi and O[k+1]>O[k]+EPS: break
            v2=k; vmin2=min(O[pk:v2+1])
            if O[pk]-vmin2<MIN_RISE or (i+1<len(peaks) and hi<=pk):
                row['end']=None; row['whyEnd']='no closing of its own (peak %.1f mm, valley %.1f mm)'%(O[pk],vmin2)
            else:
                en=min(k2 for k2 in range(pk,v2+1) if O[k2]<=vmin2+EPS)
                row['end']=round(t(en),3); row['dEnd']=round(t(en)-w['end'],3); row['atLimitEnd']=(v2==hi and i+1<len(peaks))
            out.append(row)
    return out
if __name__=='__main__':
    res={}
    for name,path in (('peanut','/tmp/look/mouth/peanut.curves.json'),('hand','/tmp/look/mouth/hand.curves.json')):
        res[name]=analyse(path)
    json.dump(res,open('/tmp/look/mouth/words.json','w'),indent=0)
    for name,rows in res.items():
        ws=[r for r in rows if 'w' in r]
        ds=[r['dStart'] for r in ws if r.get('start') is not None]; de=[r['dEnd'] for r in ws if r.get('end') is not None]
        print(name,'words',len(ws),'with a start',len(ds),'with an end',len(de),'| start median %.3f'%statistics.median(ds),'late>0.08',sum(1 for x in ds if x>0.08),'early<-0.12',sum(1 for x in ds if x<-0.12),'| end median %.3f'%statistics.median(de),'late>0.08',sum(1 for x in de if x>0.08),'early<-0.12',sum(1 for x in de if x<-0.12))
        if len(sys.argv)>1:
            for r in ws:
                if r['row']==sys.argv[1]: print(r['i'],r['w'],r['s'],r['e'],'peak',r['peakMm'],r['peakAt'],'start',r.get('start'),r.get('dStart'),r.get('why',''),'end',r.get('end'),r.get('dEnd'),r.get('whyEnd',''))
