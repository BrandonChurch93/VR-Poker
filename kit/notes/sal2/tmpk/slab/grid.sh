# grid.sh <body dir> <tier> <x0,x1,y0,y1> [view]: first kind per px and mm from it back to the facing
cd /home/user/workspace/vr && FACES_BODY_DIR=$1 FACES_HEAD_DIR=public/assets/men npx tsx /tmp/k/slab/layers.mts $2 $3 ${4:-near} 2>&1 | python3 -c "
import sys,re
rows={}
for l in sys.stdin:
    m=re.match(r'px (\d+),(\d+): (.*)',l)
    if not m: continue
    x,y=int(m.group(1)),int(m.group(2)); hs=m.group(3).split(' | ')
    if hs==['']: rows.setdefault(y,[]).append('..  -- '); continue
    first=hs[0]; k=first.split(':')[1][:2] ; d0=float(first.split()[0][1:])
    sh=[h for h in hs if 'shirt' in h and ('t11' in h or 'sal_body' in h) and 'back' not in h]
    gap=(float(sh[0].split()[0][1:])-d0)*1000 if sh else None
    rows.setdefault(y,[]).append(f'{k}{gap:5.1f}' if gap is not None else f'{k}  -- ')
for y in sorted(rows): print(y,' '.join(rows[y]))
"
