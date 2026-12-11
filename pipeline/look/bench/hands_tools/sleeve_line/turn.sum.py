import re
rows=[]
for ln in open('turn.ad2d9f1e.txt',errors='replace'):
    m=re.match(r'TURN (\w+) right (\d+): deepest on tick (\d+), (held on tick (\d+)|never held); wrist at \((-?[\d.]+), (-?[\d.]+) over the felt, (-?[\d.]+)\) mm; from shoulderOf ([\d.]+) mm, from shoulderFor ([\d.]+) mm, the two bones ([\d.]+) mm; lifted ([\d.]+), swivel (\S+); the wrist\'s bend now ([\d.]+) deg, sideways ([\d.]+) deg; least turn of the line about the wrist that clears: (.*)$',ln)
    if not m: continue
    r=dict(order=m.group(1),seed=int(m.group(2)),tick=int(m.group(3)),held=int(m.group(5)) if m.group(5) else None,x=float(m.group(6)),y=float(m.group(7)),z=float(m.group(8)),sof=float(m.group(9)),sfor=float(m.group(10)),lifted=float(m.group(12)),bend=float(m.group(14)),side=float(m.group(15)))
    for lab in ('out','in','up'):
        k=re.search(lab+r' ([\d.]+) deg \(the wrist\'s bend then ([\d.]+) deg, sideways ([\d.]+) deg, the point a forearm\'s length along the line moved ([\d.]+) mm\)',m.group(16))
        r[lab]=tuple(float(v) for v in k.groups()) if k else None
    rows.append(r)
n=len(rows)
print(f"starts read {n}; from shoulderOf {min(r['sof'] for r in rows)} to {max(r['sof'] for r in rows)} mm, over 560 in {sum(1 for r in rows if r['sof']>560)}; from shoulderFor {min(r['sfor'] for r in rows)} to {max(r['sfor'] for r in rows)} mm; lifted {min(r['lifted'] for r in rows)} to {max(r['lifted'] for r in rows)}")
print(f"wrist x {min(r['x'] for r in rows)} to {max(r['x'] for r in rows)}, over the felt {min(r['y'] for r in rows)} to {max(r['y'] for r in rows)}, z {min(r['z'] for r in rows)} to {max(r['z'] for r in rows)} mm; bend now {min(r['bend'] for r in rows)} to {max(r['bend'] for r in rows)} deg, sideways now {min(r['side'] for r in rows)} to {max(r['side'] for r in rows)} deg")
print(f"deepest tick before the hold in {sum(1 for r in rows if r['held'] is not None and r['tick']<r['held'])}, at or after in {sum(1 for r in rows if r['held'] is not None and r['tick']>=r['held'])}, never held {sum(1 for r in rows if r['held'] is None)}")
les=[min((r[l] for l in ('out','in') if r[l]),key=lambda t:t[0]) for r in rows]
which=[('out' if r['out'] and (not r['in'] or r['out'][0]<=r['in'][0]) else 'in') for r in rows]
print(f"lesser sideways turn {min(t[0] for t in les)} to {max(t[0] for t in les)} deg; 5 to 30 in {sum(1 for t in les if 5<=t[0]<=30)}, under 5 in {sum(1 for t in les if t[0]<5)}; it is out in {which.count('out')}, in in {which.count('in')}; bend after it {min(t[1] for t in les)} to {max(t[1] for t in les)} deg, 75 or less in {sum(1 for t in les if t[1]<=75)}; sideways after it {min(t[2] for t in les)} to {max(t[2] for t in les)} deg, over 25 in {sum(1 for t in les if t[2]>25)}; point moved {min(t[3] for t in les)} to {max(t[3] for t in les)} mm")
ups=[r['up'] for r in rows]
print(f"upward turn {min(t[0] for t in ups)} to {max(t[0] for t in ups)} deg; 10 to 40 in {sum(1 for t in ups if 10<=t[0]<=40)}; bend after {min(t[1] for t in ups)} to {max(t[1] for t in ups)} deg; sideways after {min(t[2] for t in ups)} to {max(t[2] for t in ups)}, over 25 in {sum(1 for t in ups if t[2]>25)}; point moved {min(t[3] for t in ups)} to {max(t[3] for t in ups)} mm")
for o in ('bottle_rocket','dice','darts','quarters','flare'):
    R=[r for r in rows if r['order']==o]; L=[min((r[l] for l in ('out','in') if r[l]),key=lambda t:t[0]) for r in R]
    print(f"{o}: {len(R)} read; from shoulderOf {min(r['sof'] for r in R)} to {max(r['sof'] for r in R)} mm; lesser sideways {min(t[0] for t in L)} to {max(t[0] for t in L)} deg (point moved {min(t[3] for t in L)} to {max(t[3] for t in L)} mm, sideways bend then {min(t[2] for t in L)} to {max(t[2] for t in L)}); up {min(r['up'][0] for r in R)} to {max(r['up'][0] for r in R)} deg (point moved {min(r['up'][3] for r in R)} to {max(r['up'][3] for r in R)} mm)")
