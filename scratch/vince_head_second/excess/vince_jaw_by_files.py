#!/usr/bin/env python3
# vince_jaw_by_files.py -- B5881 (5)(c): BY FILES, no page opened: the greatest jawOpen the faces' code gives Vince on any of his
# rows, spoken or laughed, with the row and the tick. It READS files of the game tree (src/faces is read, not touched):
#   public/faces/index.json and public/faces/<row>.json  (the rows' files: curves.jawOpen, a byte per frame, value = byte/255,
#       src/faces/performance.ts valuesAt; steps.picks[0], one digit a step, src/faces/step.ts shownFrame; src/faces/line.ts
#       lineAt reads phase 0 while a man speaks: step s = floor((tick - since)/per), frame = s*per + digit, per = tickHz/stepHz)
#   src/faces/face.ts: a spoken line owns the mouth; for Vince the file's jawOpen is taken as it is (the two scales are Donnie's
#       and Sal's); a beat's floor is 0.35 x the file's jawOpen at the beat, so it never passes the file's own greatest value.
#   src/faces/live.ts LAUGH_MIX_BY_MAN.Vince: the laugh adds pulse.jawOpen x a factor clamped to 0..1 on each of its three roads
#       (the sound's bursts, a wordless start, the body's laugh); hold carries no jawOpen. The tool reads the number from the file.
# Usage: python3 -B vince_jaw_by_files.py <game tree>
import sys, json, base64, re, os
G = sys.argv[1]; F = os.path.join(G, 'public/faces')
cfg = json.load(open(os.path.join(G, 'config/showcase.json')))
tickHz = cfg['clock']['tickHz']; stepHz = cfg['faces']['stepHz']; per = tickHz // stepHz
idx = json.load(open(os.path.join(F, 'index.json')))['rows']
mine = [r for r, v in idx.items() if v.get('man') == 'Vince']
print(f"tickHz {tickHz}, faces.stepHz {stepHz}, ticks a step {per}; rows in the index {len(idx)}, Vince's {len(mine)}")
out = []; nofile = []; nojaw = []
for r in mine:
    p = os.path.join(F, r + '.json')
    if not os.path.exists(p): nofile.append(r); continue
    j = json.load(open(p)); fr = j['frames']; hz = j['hz']; c = j.get('curves', {}).get('jawOpen')
    if c is None: nojaw.append(r); continue
    v = [c / 255.0] * fr if isinstance(c, (int, float)) else [b / 255.0 for b in base64.b64decode(c)]
    assert len(v) == fr and hz == tickHz, (r, len(v), fr, hz)
    st = j['steps']; assert st['hz'] == stepHz and st['per'] == per, (r, st['hz'], st['per'])
    picks = st['picks'][0]; shown = [min(fr - 1, s * per + int(d)) for s, d in enumerate(picks)]
    js = [v[f] for f in shown]; sb = max(range(len(js)), key=lambda s: js[s]); fb = max(range(fr), key=lambda f: v[f])
    beats = [a for a in j.get('accents', []) if a[0] == 'beat']
    out.append(dict(row=r, kind=j.get('kind'), silent=j.get('silent'), frames=fr, steps=len(picks), shownMax=js[sb], step=sb, tick0=sb * per, tick1=sb * per + per - 1,
                    frame=shown[sb], curveMax=v[fb], curveFrame=fb, beats=len(beats), v=v, shown=shown))
print(f"read {len(out)} rows' files with a jawOpen curve; in the index with no file {len(nofile)} {nofile[:8]}; with no jawOpen curve {len(nojaw)} {nojaw[:8]}")
kinds = {}
for o in out: kinds[(o['kind'], o['silent'])] = kinds.get((o['kind'], o['silent']), 0) + 1
print("rows by (kind, silent):", kinds)
c607 = next((o for o in out if o['row'] == 'C6.07'), None)
if c607: s = 14 // per; print(f"CHECK against the page's read-back (C6.07, 14 ticks into the line, page said jawOpen 0.3843): step {s}, frame {c607['shown'][s]}, by files {c607['v'][c607['shown'][s]]:.4f}")
out.sort(key=lambda o: -o['shownMax'])
print("\nSPOKEN, stepped as the page steps it (the frame each step shows): the ten rows with the greatest jawOpen")
print("  row      kind   frames steps | jawOpen | step  ticks into the line  frame | the curve's greatest at any frame (frame) | beats")
for o in out[:10]:
    print(f"  {o['row']:8s} {str(o['kind']):6s} {o['frames']:5d} {o['steps']:5d} | {o['shownMax']:.4f}  | {o['step']:4d}  {o['tick0']:4d} to {o['tick1']:4d}          {o['frame']:5d} | {o['curveMax']:.4f} ({o['curveFrame']})                        | {o['beats']}")
import statistics
sm = [o['shownMax'] for o in out]
print(f"\nover Vince's {len(out)} rows, each row's greatest shown jawOpen: least {min(sm):.4f}, median {statistics.median(sm):.4f}, greatest {max(sm):.4f}")
for t in (0.36, 0.3843, 0.50):
    n = sum(1 for x in sm if x > t); ticks = sum(per * sum(1 for f in o['shown'] if o['v'][f] > t) for o in out)
    print(f"  rows whose shown jawOpen passes {t}: {n} of {len(out)}; ticks over it, all rows: {ticks} ({ticks / tickHz:.2f} s)")
cm = max(out, key=lambda o: o['curveMax'])
print(f"the greatest value on any frame of any row's curve, shown or not: {cm['curveMax']:.4f}, row {cm['row']} frame {cm['curveFrame']}")
src = open(os.path.join(G, 'src/faces/live.ts')).read()
m = re.search(r"LAUGH_MIX_BY_MAN[^=]*=\s*\{\s*Vince:\s*\{(.*?)\n  Donnie:", src, re.S); blk = m.group(1)
hold, pulse = blk.split('pulse:', 1)
hj = re.search(r"^\s*jawOpen:\s*([0-9.]+)", hold, re.M); pj = re.search(r"^\s*jawOpen:\s*([0-9.]+)", pulse, re.M)
print(f"\nLAUGHED (src/faces/live.ts LAUGH_MIX_BY_MAN.Vince): hold.jawOpen {hj.group(1) if hj else 'none'}; pulse.jawOpen {pj.group(1) if pj else 'none'}; the factor on pulse is clamped 0..1 on every road, so the laugh's greatest jawOpen by files is {pj.group(1) if pj else '?'}")
