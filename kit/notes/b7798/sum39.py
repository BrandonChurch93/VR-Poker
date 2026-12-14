# 45.375's count, named and forecast there first. BY FILE, zero starts: my kept dump of Dec 11 (the stamps of 24 nights on 0743e0b4, the list read).
# Each pot move by seat: alone by the stamp (since == first and known - first >= 4), begun late (since - first of 1 to 3), already in it (since <= first and known - first < 4), other.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
M=collections.OrderedDict()
for r in rows:
    if r['kind']=='pot': M.setdefault((r['seed'],r['seat'],r['first']),[]).append(r)
C=collections.Counter(); K=collections.Counter()
for (seed,seat,first),v in M.items():
    s=v[0]['since']-first; k=v[0]['known']-first
    what='alone by the stamp' if s==0 and k>=4 else 'begun late' if 1<=s<=3 else 'already in it' if s<=0 and k<4 else 'other'
    C[(seat,what)]+=1; K[(seat,what,s,k)]+=1
print('pots',len(M))
for seat in ('Sal','Donnie','Vince'):
    n=sum(c for (a,w),c in C.items() if a==seat)
    print(seat,n,{w:c for (a,w),c in sorted(C.items()) if a==seat})
dv=sum(c for (a,w),c in C.items() if a in('Donnie','Vince')); late=sum(c for (a,w),c in C.items() if a in('Donnie','Vince') and w=='begun late'); inn=sum(c for (a,w),c in C.items() if a in('Donnie','Vince') and w=='already in it')
print('Donnie and Vince together',dv,'; begun late',late,'(%.0f in 100)'%(100*late/dv),'; already in it',inn,'(%.0f in 100)'%(100*inn/dv))
print('since - first, known - first by seat (the six most):',[(k,c) for k,c in K.most_common(8)])
