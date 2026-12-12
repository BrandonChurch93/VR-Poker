# the claim "NOT CLEAR at 20 of 20": the 20 right-hand places of the cloth read against this sum's table
import re,json
read=json.load(open('/tmp/wp/fo44/places.json'))['read']
rt=[(o,k) for o,k,w in read if w=='both']
T={}
for l in open('/tmp/wp/fo52/clear_map_41.md'):
    c=[x.strip() for x in l.split('|')]
    if len(c)>8 and c[2].isdigit(): T[(c[1],int(c[2]),c[4])]=c[7]
print("right-hand places of the cloth read:",len(rt),"; in the shop's 41:",sum(1 for q in rt if q+('right',) in T),"; the sum's word NOT CLEAR at",sum(1 for q in rt if T.get(q+('right',))=='NOT CLEAR'),"; not in the 41:",[q for q in rt if q+('right',) not in T][:8])
