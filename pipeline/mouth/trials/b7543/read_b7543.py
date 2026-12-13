#!/usr/bin/env python3
"""read_b7543.py (B7543 (5); WORDS_b7543.md pushed first; pushed before it runs; run ONCE; by file, on the start's print; no page). The renderer's counts at OFF, ON and BACK against the
forecast's rows. It names no cause."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(HERE, 'out', 'print_rough.json')
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
if not os.path.isfile(P): print("NOT READ: no print of the page"); sys.exit(2)
r = json.load(open(P)); cells = r.get('cells', []); print(f"the print: seconds {r.get('seconds')}; cells {len(cells)}; error {str(r.get('error'))[:300]}; handed {json.dumps(r.get('handed'))}; notes {len(r.get('notes', []))}; head {json.dumps(r.get('head'))}")
C = {}
for c in cells:
    k = c['key'][0]; n = c.get('counts') or {}; C[k] = n
    print(f"-- {c['key']}: sha256 {c['sha256'][:16]}")
    if 'error' in n or not n: print(f"   NOT READ: {json.dumps(n)}"); continue
    print(f"   draws {n['draws']}, triangles {n['triangles']}, draws not of triangles {n['drawsNotOfTriangles']}; in the shadow passes: {json.dumps(n['inTheShadowPasses'])}; outside them: {json.dumps(n['outsideTheShadowPasses'])}")
    print(f"   shadow passes: {json.dumps(n['shadowPasses'])}; draws of the scene inside the still: {n['drawsOfTheScene']}")
    print(f"   the renderer's own after: {json.dumps(n['theRenderersOwn'])}; held: {json.dumps(n['held'])}; the page's own: {json.dumps(n['thePagesOwn'])[:600]}; begun: {json.dumps(c.get('countBegun'))}")
ok = lambda n: bool(n) and 'error' not in n and n.get('draws', 0) >= 10
off, on, back = C.get('1'), C.get('2'), C.get('3')
print("==== THE ROWS OF THE FORECAST")
if ok(off): row('C1', 55 <= off['draws'] <= 140 and 100000 <= off['triangles'] <= 240000, 'OFF: draws 90 (55 to 140); triangles 165,000 (100,000 to 240,000)', f"draws {off['draws']}; triangles {off['triangles']:,}")
else: print(f"(C1) NOT READ: {json.dumps(off)[:300]}")
if ok(on): row('C2', 70 <= on['draws'] <= 185 and 130000 <= on['triangles'] <= 370000, 'ON: draws 116 (70 to 185); triangles 235,000 (130,000 to 370,000)', f"draws {on['draws']}; triangles {on['triangles']:,}")
else: print(f"(C2) NOT READ: {json.dumps(on)[:300]}")
if ok(off) and ok(on):
    dd, dt = on['draws'] - off['draws'], on['triangles'] - off['triangles']
    row('C3', 8 <= dd <= 30 and 20000 <= dt <= 120000, "the paper's line: ON less OFF: draws 14 (8 to 30); triangles 45,000 (20,000 to 120,000)", f"draws {dd:+d}; triangles {dt:+,}")
    row('C3b', 10 <= dd <= 45 and 25000 <= dt <= 140000, 'said again in the words: ON less OFF: draws 26 (10 to 45); triangles 70,000 (25,000 to 140,000)', f"draws {dd:+d}; triangles {dt:+,}")
    so, sn = off['outsideTheShadowPasses'], on['outsideTheShadowPasses']
    row('C5', so == sn, 'all of the more draws lie in the shadow passes; outside them OFF and ON are the same', f"outside: OFF {json.dumps(so)}, ON {json.dumps(sn)}; in the passes: OFF {json.dumps(off['inTheShadowPasses'])}, ON {json.dumps(on['inTheShadowPasses'])}")
else: print("(C3), (C3b), (C5) NOT READ")
if ok(off) and ok(back): row('C4', (off['draws'], off['triangles']) == (back['draws'], back['triangles']), 'BACK against OFF: the same draws and triangles, to the one', f"OFF {off['draws']} and {off['triangles']:,}; BACK {back['draws']} and {back['triangles']:,}")
else: print("(C4) NOT READ")
n9 = r.get('nine')
if n9:
    print(f"the 9 meshes: meshes in the scene {n9['meshesInTheScene']}, that cast (before ON) {n9['meshesThatCast']}"); [print(f"      {m['of']}: {m['name']}: triangles {m['triangles']:g}, points {m['points']}, draw range {m['drawRange']}, casts {m['casts']}, culled {m['culled']}, skinned {m['skinned']}, shapes {m['shapes']}") for m in n9['the9']]
    v = [m for m in n9['the9'] if m['name'] == 'head' and (m['of'] or '').lower().startswith('vince')]
    row('C6', len(n9['the9']) == 9 and len(v) == 1 and v[0]['triangles'] == 12646 and 30000 <= n9['trianglesOfThe9'] <= 60000, "the 9 meshes: Vince's head 12,646; all 9 together 40,000 (30,000 to 60,000)", f"meshes {len(n9['the9'])}; Vince's head {[m['triangles'] for m in v]}; together {n9['trianglesOfThe9']:,g}")
else: print("(C6) NOT READ")
sh = [c['sha256'][:16] for c in cells]; cast = (r.get('shadowOn') or {}).get('meshes')
row('C7', cast == 9 and sh == ['9da0ca59754e210a', '88500a4f796997e1', '9da0ca59754e210a'], 'meshes made to cast 9; stills 9da0ca59754e210a, 88500a4f796997e1, 9da0ca59754e210a', f"meshes {cast}; stills {sh}")
ds = [C[k].get('drawsOfTheScene') for k in '123' if ok(C.get(k))]
row('C8', bool(ds) and all(1 <= d <= 2 for d in ds), 'draws of the scene inside one still: 1 (1 to 2)', f"{ds}")
print("(C9) stands in the chain's print (seconds, exit, shell left, root, memory, /dev/shm), not here.")
