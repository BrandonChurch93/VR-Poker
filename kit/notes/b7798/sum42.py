# 45.381's count, named and forecast there first. BY FILE, zero starts: my kept dump (24 nights on 0743e0b4).
# For each seed with men's pushes of five: the first tick of each five beside the night's last stamped tick and the count of stamped moves after the fives.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
last=collections.defaultdict(int); M=collections.OrderedDict()
for r in rows:
    last[r['seed']]=max(last[r['seed']],r['first'])
    M.setdefault((r['seed'],r['seat'],r['kind'],r['first']),[]).append(r)
five=collections.defaultdict(list)
for k,v in M.items():
    if k[2] in('ante','bet','call','raise') and len(v)==5: five[k[0]].append(k)
for s in sorted(five):
    t=[k[3] for k in five[s]]
    after=collections.Counter(k[2] for k in M if k[0]==s and k[3]>max(t))
    antes=sum(1 for k in M if k[0]==s and k[2]=='ante' and min(t)-600<k[3]<min(t))
    print('seed',s,'fives at',t,'by',[k[1] for k in five[s]],'; night\'s last stamp',last[s],'; moves after the fives',dict(after),'; antes in the 600 counts before',antes)
