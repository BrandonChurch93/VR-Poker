#!/usr/bin/env python3
"""read_b7552.py (B7552 (6); WORDS_b7552.md pushed first; pushed before it runs; run ONCE; by file, on the start's print and its four stills; no page). The counts by map and by mesh at
OFF, ON, HEADS ALONE and BACK against the forecast's rows. It names no cause."""
import hashlib, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(HERE, 'out', 'print_rough.json'); D = '/dev/shm/mi/b7552/draw'
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
if not os.path.isfile(P): print("NOT READ: no print of the page"); sys.exit(2)
r = json.load(open(P)); cells = r.get('cells', [])
print(f"the print: seconds {r.get('seconds')}; cells {len(cells)}; error {str(r.get('error'))[:400]}; notes {len(r.get('notes', []))}; the wrap {json.dumps(r.get('wrap'))}; made to cast {json.dumps(r.get('shadowOn'))}; heads alone {json.dumps(r.get('headsAloneOn'))}; same {json.dumps(r.get('same'))}")
C, M = {}, {}
for c in cells:
    k = c['key'][0]; n = c.get('counts') or {}; C[k] = n; w = c.get('byMapAndMesh') or {}
    print(f"==== {c['key']}: sha256 {c['sha256'][:16]}")
    if 'error' in n or not n: print(f"   NOT READ: {json.dumps(n)}"); continue
    print(f"   draws {n['draws']}, triangles {n['triangles']:,}; in the shadow passes {json.dumps(n['inTheShadowPasses'])}; outside {json.dumps(n['outsideTheShadowPasses'])}; draws of the scene {n['drawsOfTheScene']}; held {json.dumps(n['held'])}")
    print(f"   shadow passes: {json.dumps(n['shadowPasses'])}")
    print(f"   rows made before the still (not counted): {len((c.get('rowsBeforeTheStill') or {}).get('rows') or {})}; the wrap's mode {w.get('mode')}; cuts by the wrap {w.get('cutsByTheWrap')}")
    maps = {}
    for key, v in sorted((w.get('rows') or {}).items()):
        m, owner, name = key.split('|', 2); maps.setdefault(m, []).append((owner, name, v))
    M[k] = maps; sd = st = 0
    for m in sorted(maps):
        d = sum(v['draws'] for _, _, v in maps[m]); t = sum(v['triangles'] for _, _, v in maps[m]); sd += d; st += t
        print(f"   MAP {m}: draws {d}, triangles {t:,g}; meshes asked {len(maps[m])}")
        for owner, name, v in maps[m]:
            print(f"      {'DRAWN' if v['draws'] else 'asked, not drawn'}: {owner} | {name}: asks {v['asks']}, draws {v['draws']}, triangles {v['triangles']:,g}{', cut by the wrap ' + str(v['cutByTheWrap']) if v['cutByTheWrap'] else ''}")
    sp = n['inTheShadowPasses']; print(f"   the wrap's sum over the maps: draws {sd}, triangles {st:,g}; the counter's shadow passes: draws {sp['draws']}, triangles {sp['triangles']:,}; the same: {sd == sp['draws'] and round(st) == sp['triangles']}")
    C[k]['_sum'] = (sd, round(st))
    cs = c.get('castersAfter') or {}; print(f"   meshes that cast after this still: {len(cs)}"); [print(f"      {key}: {json.dumps(v)}") for key, v in sorted(cs.items())]
ok = lambda n: bool(n) and 'error' not in n and n.get('draws', 0) >= 10
off, on, he, back = C.get('1'), C.get('2'), C.get('3'), C.get('4')
HE = lambda name: name == 'head' or name.startswith('eyeball_')
def split(maps):
    o = {'lamp heads': [0, 0], 'lamp others': [0, 0], 'tops heads': [0, 0], 'tops others': [0, 0], 'another': [0, 0]}
    for m, rows in (maps or {}).items():
        for owner, name, v in rows:
            g = ('lamp ' if m == 'lamp' else 'tops ' if m.startswith('man-top-') else None); kk = (g + ('heads' if HE(name) else 'others')) if g else 'another'
            o[kk][0] += v['draws']; o[kk][1] += round(v['triangles'])
    return o
print("==== THE ROWS OF THE FORECAST")
if ok(off) and ok(on) and ok(back): row('H3', (off['draws'], off['triangles'], on['draws'], on['triangles'], back['draws'], back['triangles']) == (66, 161008, 81, 216314, 66, 161008), 'OFF 66 and 161,008; ON 81 and 216,314; BACK as OFF', f"OFF {off['draws']} and {off['triangles']:,}; ON {on['draws']} and {on['triangles']:,}; BACK {back['draws']} and {back['triangles']:,}")
else: print("(H3) NOT READ")
sh = [c['sha256'][:16] for c in cells]
row('H4', len(sh) == 4 and [sh[0], sh[1], sh[3]] == ['9da0ca59754e210a', '88500a4f796997e1', '9da0ca59754e210a'], "stills of OFF, ON, BACK: 9da0ca59754e210a, 88500a4f796997e1, 9da0ca59754e210a", f"{sh}")
if ok(on):
    s = split(M.get('2')); print(f"   ON, split: {json.dumps(s)}")
    row('H5', s['tops heads'] == [9, 38299] and s['lamp heads'] == [0, 0], 'at ON the 9 each in its OWN top map, none in the lamp\'s', f"top maps: heads and eyeballs {s['tops heads']}; the lamp's map: heads and eyeballs {s['lamp heads']}")
    ev = {}
    for m, rows in (M.get('2') or {}).items():
        if m.startswith('man-top-'): ev[m] = sorted((owner, name, v['draws'], round(v['triangles'])) for owner, name, v in rows if v['draws'] and not HE(name))
    row('H6', len(ev) == 3 and all(len(x) == 2 and all(o == 'table' for o, _, _, _ in x) and sum(t for _, _, _, t in x) == 5669 for x in ev.values()), 'past the 9 at ON: the table\'s "every" shapes, 2 a map and 5,669 a map', json.dumps(ev))
else: print("(H5), (H6) NOT READ")
if ok(off) and ok(he):
    dd, dt = he['draws'] - off['draws'], he['triangles'] - off['triangles']; s = split(M.get('3')); print(f"   HEADS ALONE, split: {json.dumps(s)}")
    row('H7', (dd, dt) == (9, 38299) and [s['lamp heads'][0] + s['lamp others'][0], s['lamp heads'][1] + s['lamp others'][1]] == [6, 26450], 'HEADS ALONE less OFF +9 and +38,299, all in the top maps; the lamp\'s map 6 and 26,450; the whole 75 and 199,307 (high +15 and +55,306)', f"{dd:+d} and {dt:+,}; the whole {he['draws']} and {he['triangles']:,}; the lamp's map {s['lamp heads'][0] + s['lamp others'][0]} and {s['lamp heads'][1] + s['lamp others'][1]:,}; top maps heads {s['tops heads']}, others {s['tops others']}; outside the passes {json.dumps(he['outsideTheShadowPasses'])}")
else: print("(H7) NOT READ")
if ok(off):
    lamp = (M.get('1') or {}).get('lamp') or []; dr = [(o, n, v['draws'], round(v['triangles'])) for o, n, v in lamp if v['draws']]
    row('H9', sum(d for _, _, d, _ in dr) == 6 and not any(HE(n) for _, n, _, _ in dr), "the lamp's map at OFF: 6 draws, no head and no eyeball", json.dumps(dr))
else: print("(H9) NOT READ")
row('H10', all(ok(C.get(k)) and C[k]['_sum'] == (C[k]['inTheShadowPasses']['draws'], C[k]['inTheShadowPasses']['triangles']) for k in '1234'), "the wrap's sum equals the counter's shadow passes in each draw", json.dumps({k: (C[k].get('_sum'), C[k].get('inTheShadowPasses')) for k in '1234' if C.get(k)}))
print("==== THE 34 px (columns 544 to 549, rows 548 to 552 in full; and (549, 547), (544 to 546, 553)); Lum by Rec. 709 on the still's own bytes")
try:
    import numpy as np
    from PIL import Image
    PX = [(x, y) for y in range(548, 553) for x in range(544, 550)] + [(549, 547), (544, 553), (545, 553), (546, 553)]
    def lum(p):
        b = open(p, 'rb').read(); a = np.asarray(Image.open(p).convert('RGB')).astype(float); v = [0.2126 * a[y, x, 0] + 0.7152 * a[y, x, 1] + 0.0722 * a[y, x, 2] for x, y in PX]
        return hashlib.sha256(b).hexdigest()[:16], sum(v) / len(v), sum(1 for q in v if q < 32)
    L = {}
    for label, p in [('kept: b7419 as it stands (my paper: 49.2)', '/dev/shm/mi/b7419/draw/rough_f46_c1_seat.plain.png'), ('kept: b7419 the shadow (my paper: 29.6)', '/dev/shm/mi/b7419/draw/rough_f46_c1_seat.shadow.png'), ('1 OFF', D + '/rough_f46_c1_seat.plain.png'), ('2 ON', D + '/rough_f46_c1_seat.shadow.png'), ('3 HEADS ALONE', D + '/rough_f46_c1_seat.heads.png'), ('4 BACK', D + '/rough_f46_c1_seat.plain_again.png')]:
        if not os.path.isfile(p): print(f"   {label}: NOT READ, no file"); continue
        s, m, n = lum(p); L[label] = (s, m); print(f"   {label}: sha256 {s}; px {len(PX)}; Lum {m:.2f}; under 32: {n} of {len(PX)}")
    if '3 HEADS ALONE' in L: row('H8', 26 <= L['3 HEADS ALONE'][1] <= 46, 'the 34 px at HEADS ALONE: Lum 29.6 (26 to 46); the still as ON to the byte at trust 4 in 10', f"Lum {L['3 HEADS ALONE'][1]:.2f}; as ON to the byte: {L.get('2 ON', ('', 0))[0] == L['3 HEADS ALONE'][0]}")
    else: print("(H8) NOT READ")
    if '2 ON' in L and '3 HEADS ALONE' in L:
        a = np.asarray(Image.open(D + '/rough_f46_c1_seat.shadow.png').convert('RGB')).astype(int); b = np.asarray(Image.open(D + '/rough_f46_c1_seat.heads.png').convert('RGB')).astype(int); df = np.abs(a - b).max(axis=2); ys, xs = np.nonzero(df)
        print(f"   HEADS ALONE against ON over the whole still: px that differ {int((df > 0).sum())} of {df.size}; greatest difference {int(df.max())}; " + (f"they lie in columns {int(xs.min())} to {int(xs.max())}, rows {int(ys.min())} to {int(ys.max())}; of the 34 px, differing {sum(1 for x, y in PX if df[y, x] > 0)}" if len(xs) else "none"))
except Exception as e: print(f"(H8) NOT READ: {str(e)[:300]}")
print("(H1), (H2) stand in the chain's print (seconds, exit, shell left, root, memory), not here.")
