# SCRATCH B4395 (3): the film teeth under the chin by parts, from draw21's parts.json and its masks.
import json, sys, numpy as np
from PIL import Image
from collections import Counter
D=sys.argv[1] if len(sys.argv)>1 else 'U_film_close'
P=json.load(open(D+'/film.parts.json')); rows=P['rows']
print({k:P[k] for k in P if k!='rows'})
d=D+'/film.'
def m(n): return np.asarray(Image.open(d+n+'.png').convert('RGB')).astype(int)
wing=m('wing').max(-1)>127; head=m('head').max(-1)>127; hnw=m('headnowing').max(-1)>127
R={(r['x'],r['y']):r for r in rows}
wv=[(x,y) for (x,y) in R if wing[y,x]]
print('wing visible px in the box',len(wv),'; of them with a kept triangle by the lay',sum(1 for p in wv if 'k' in R[p]),'; px with a kept triangle, wing not visible',sum(1 for p,r in R.items() if 'k' in r and not wing[p[1],p[0]]))
def ch(x,y):
    r=R[(x,y)]
    if wing[y,x]:
        k=r.get('k')
        if not k: return '?'
        if r['m0']: return 'F'
        return 'P' if max(k['push'])>0 else ('c' if k['cutb'] else 'w')
    if 'k' in r: return 'b'
    if r['drop']: return 'D' if not r['m0'] else 'd'
    if r['lift']: return 'L' if not r['m0'] else 'l'
    return 'm' if r['m0'] else ('h' if head[y,x] else '.')
print('key: w wing drawn, kept triangle with no pushed point and no cut border; c the same with a border edge shared with a dropped triangle; P kept triangle with a pushed point; F wing drawn inside the grown face mask; d a dropped triangle (at the lift) inside the mask; D a dropped triangle outside the mask; l/L the lifted wing with no stop stood here (in/out of mask), no dropped triangle; m in the mask, no wing at the lift; h head, none of these; b kept triangle hidden')
for name,(x0,x1,y0,y1) in {'left':(268,306,510,534),'right':(400,444,514,536)}.items():
    print(name,'x',x0,'to',x1)
    for y in range(y0,y1+1): print(y,''.join(ch(x,y) for x in range(x0,x1+1)))
print(Counter(ch(x,y) for (x,y) in R))
json.dump({f'{x},{y}':ch(x,y) for (x,y) in R},open(D+'/classes.json','w'))
# second print: the px where the lifted wing stood outside the camera's grown face mask and no wing is drawn (classes D, L), and class b
ha=m('headalone')
def hgt(x,y): return ha[y,x][1]/255.0 if ha[y,x][0]>127 else None
for name,(x0,x1,y0,y1) in {'left (notch and tooth)':(274,300,514,530),'right (bump and step)':(404,436,517,532),'whole box':(250,460,500,545)}.items():
    D=[R[(x,y)] for x in range(x0,x1+1) for y in range(y0,y1+1) if ch(x,y)=='D']
    L=[R[(x,y)] for x in range(x0,x1+1) for y in range(y0,y1+1) if ch(x,y)=='L']
    B=[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1) if ch(x,y)=='b']
    print(name,': D',len(D),'L',len(L),'b',len(B))
    print('  D by (points in the camera eye mask, points in the lower eye mask):',sorted(Counter(tuple(r['de']) for r in D).items()))
    print('  D by round of the drop and kind (0 = three corners stopped, 1 = all six stopped):',sorted(Counter((r['dround'],r['dkind']) for r in D).items()))
    if D: print('  D dropped triangle longest edge px: least %.1f middle %.1f most %.1f'%(min(r['dedge'] for r in D),sorted(r['dedge'] for r in D)[len(D)//2],max(r['dedge'] for r in D)))
    print('  L by (eye0, eye1) points of the lifted file triangle in mask:',sorted(Counter(tuple(r['le']) for r in L).items()),'; pushed points of it:',sorted(Counter(sum(1 for p in r['lpush'] if p>0) for r in L).items()), '; push mm most', max([max(r['lpush']) for r in L] or [0]))
    hb=[hgt(x,y) for (x,y) in B if head[y,x]]
    print('  b: head drawn at',len(hb),'of',len(B),'; head file height there least %.3f most %.3f (the mask takes 0.436 and over)'%(min(hb),max(hb)) if hb else '  b none')
# the P px: push mm
Pp=[max(R[p]['k']['push']) for p in R if ch(*p)=='P']
print('P px',len(Pp),'push mm least %.2f middle %.2f most %.2f'%(min(Pp),sorted(Pp)[len(Pp)//2],max(Pp)))
# gap thickness: per column, px between the mask's lowest row and the first drawn wing px below it
def col(x):
    ys=[y for y in range(500,546) if R[(x,y)]['m0']]
    if not ys: return None
    ym=max(ys); yw=[y for y in range(ym+1,546) if wing[y,x]]
    return (yw[0]-ym-1) if yw else None
print('gap px per column between the camera mask lowest px and the first drawn wing px below, x 250..460:')
print(' '.join(str(col(x)) if col(x) is not None else '-' for x in range(250,461)))
# the grown mask's lower outline and the raw mask's (y of the lowest mask px per column)
print('mask lowest y, grown:',' '.join(str(max([y for y in range(500,546) if R[(x,y)]['m0']] or [0])) for x in range(268,307)))
print('mask lowest y, raw  :',' '.join(str(max([y for y in range(500,546) if R[(x,y)]['r0']] or [0])) for x in range(268,307)))
