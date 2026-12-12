# over.sh <body dir> <tier> <x0,x1,y0,y1> [view]: px where the facing is met first and the collar's own shirt lies behind it on the ray (count, and the least mm between)
cd /home/user/workspace/vr && FACES_BODY_DIR=$1 FACES_HEAD_DIR=public/assets/men npx tsx /tmp/k/slab/layers.mts $2 $3 ${4:-near} 2>&1 | python3 -c "
import sys,re
n=0; ds=[]; tot=0
for l in sys.stdin:
    m=re.match(r'px (\d+),(\d+): (.*)',l)
    if not m: continue
    hs=m.group(3).split(' | ')
    if hs==['']: continue
    f=hs[0]
    isf=lambda h: ('sal_shirt:shirt t11' in h and int(re.search(r' t(\d+)',h).group(1))>=11052) or ('sal_body:shirt' in h and int(re.search(r' t(\d+)',h).group(1))>=2617)
    if 'shirt' in f and isf(f):
        tot+=1
        rest=[h for h in hs[1:] if 'shirt' in h and not isf(h)]
        if rest: n+=1; ds.append((float(rest[0].split()[0][1:])-float(f.split()[0][1:]))*1000)
print('facing first px',tot,'with the collar behind it',n,('least mm %.1f most %.1f'%(min(ds),max(ds))) if ds else '')
"
