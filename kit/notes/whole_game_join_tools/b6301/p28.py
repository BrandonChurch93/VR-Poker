# B6665 (4), beside p27: the programs linked (the reader's own record) in the first picture's load and in each redraw's span, with their kinds.
import json,sys,collections
for TG in sys.argv[1:]:
    d=json.load(open(f'/dev/shm/b6547/a12_{TG}.lobby.json')); l=d['lobby']; M=d['T']['marks']; L=l['links']
    sp=[('before the first resize',0,M[0]['now']),('redraw 1',M[0]['now'],M[1]['now']),('redraw 2',M[1]['now'],M[1]['now']+13000)]
    for nm,x0,x1 in sp:
        S=[x for x in L if x0<=x['at']<x1]
        print(f"{TG} {nm}: links {len(S)}"+(': '+'; '.join(f"{x.get('kind')} {str(x.get('marks'))[:60]} key {str(x.get('key'))[:30]} at {x['at']:,.1f}" for x in S[:4]) if 0<len(S)<=4 else ''))
