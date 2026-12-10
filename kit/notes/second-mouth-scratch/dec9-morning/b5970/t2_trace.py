#!/usr/bin/env python3
"""SCRATCH t2_trace.py: B5970 (3), by files, no build, nothing written: what differs between the joined tip's pair of Donnie's head files and my
base's pair, part by part. (A) the fit's entries; (B) the tool's files; (C) the piece's points (the model's npz); (D) the head's own
points (the pair each fit was built from); (E) the fitted files, the head's draw by _PART and the teeth, with counts and the largest move in mm."""
import sys, json, hashlib, difflib, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
BT, TT = '/tmp/l9/tool', '/tmp/l8/tool'; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()[:8]
fb, ft = json.load(open(BT + '/fit/donnie.json')), json.load(open(TT + '/fit/donnie.json'))
print('(A) the fit, pipeline/mouth/fit/donnie.json: base %s, tip %s; entries %d and %d' % (sha(BT + '/fit/donnie.json'), sha(TT + '/fit/donnie.json'), len(fb), len(ft)))
def flat(o, p=''):
    if isinstance(o, dict):
        out = {}
        for k, v in o.items(): out.update(flat(v, p + '/' + k))
        return out
    return {p: o}
for k in sorted(set(fb) | set(ft)):
    if k.lower().endswith('note') or k in ('says', 'notes'):
        if fb.get(k) != ft.get(k): print('   %s: words alone, %s' % (k, 'base alone' if k not in ft else 'tip alone' if k not in fb else 'differ'))
        continue
    if k not in ft: print('   %s: BASE ALONE: %s' % (k, json.dumps(fb[k])[:330])); continue
    if k not in fb: print('   %s: TIP ALONE: %s' % (k, json.dumps(ft[k])[:330])); continue
    if fb[k] != ft[k]:
        a, b = flat(fb[k]), flat(ft[k])
        for q in sorted(set(a) | set(b)):
            if a.get(q, 'absent') != b.get(q, 'absent'): print('   %s%s: base %s; tip %s' % (k, q, json.dumps(a.get(q, 'absent'))[:200], json.dumps(b.get(q, 'absent'))[:200]))
print('(B) the tool\'s files that differ (sha256, lines taken out of the base\'s | lines put in on the tip):')
for f in ('fit_mouth.py', 'teeth_nodes.py', 'glbio.py', 'paint_tone.py', 'make_piece.py', 'built/piece.rough.npz', 'built/piece.film.npz'):
    try: a, b = sha(BT + '/' + f), sha(TT + '/' + f)
    except FileNotFoundError as e: print('   %s: %s' % (f, e)); continue
    if a == b: print('   %s: the same, %s' % (f, a)); continue
    if f.endswith('.py'):
        d = list(difflib.unified_diff(open(BT + '/' + f).read().split('\n'), open(TT + '/' + f).read().split('\n'), lineterm='', n=0)); print('   %s: base %s, tip %s; %d | %d' % (f, a, b, sum(1 for l in d if l.startswith('-') and not l.startswith('---')), sum(1 for l in d if l.startswith('+') and not l.startswith('+++'))))
    else: print('   %s: base %s, tip %s' % (f, a, b))
def cmp_draw(pa, pb, name, tag, byparts=False):
    try: a, b = glbio.read_draw(*glbio.load(pa), name), glbio.read_draw(*glbio.load(pb), name)
    except Exception as e: print('   %s %s: not read (%s)' % (tag, name, str(e)[:120])); return None
    PA, PB = a['attrs']['POSITION'].astype(float) * 1000, b['attrs']['POSITION'].astype(float) * 1000; out = ['points %d and %d' % (len(PA), len(PB)), 'triangles %d and %d' % (len(a['idx']) // 3, len(b['idx']) // 3)]
    if len(PA) != len(PB): print('   %s %s: %s; the counts differ, rows are not matched here' % (tag, name, '; '.join(out))); return a, b
    mv = np.linalg.norm(PA - PB, axis=1); rows = np.nonzero(mv > 0)[0]; out.append('places differ at %d rows, the largest move %.3f mm%s' % (len(rows), mv.max(), (' (row %d)' % mv.argmax()) if len(rows) else ''))
    for k in sorted(a['attrs']):
        if k == 'POSITION' or k not in b['attrs']: continue
        x, y = np.asarray(a['attrs'][k]).reshape(len(PA), -1), np.asarray(b['attrs'][k]).reshape(len(PB), -1); out.append('%s %d rows' % (k, int((x != y).any(1).sum())))
    out.append('index %s' % ('the same' if np.array_equal(a['idx'], b['idx']) else 'differs'))
    na, nb = list(a['names']), list(b['names']); 
    if na != nb: out.append('shape names differ (%d and %d)' % (len(na), len(nb)))
    else:
        dm = [(float(np.linalg.norm((u.astype(float) - v.astype(float)) * 1000, axis=1).max()), n) for u, v, n in zip(a['targets'], b['targets'], na)]; ds = [d for d in dm if d[0] > 0]
        out.append('shapes that differ %d of %d%s' % (len(ds), len(dm), (', the largest %.3f mm in %s' % max(ds)) if ds else ''))
    print('   %s %s: %s' % (tag, name, '; '.join(out)))
    if byparts and '_PART' in a['attrs']:
        pa_ = np.asarray(a['attrs']['_PART']).reshape(-1).round().astype(int); pb_ = np.asarray(b['attrs']['_PART']).reshape(-1).round().astype(int)
        for p in sorted(set(pa_.tolist())):
            m = pa_ == p; r = np.nonzero(m & (mv > 0))[0]; cdif = int((np.asarray(a['attrs']['COLOR_0']).reshape(len(PA), -1)[m] != np.asarray(b['attrs']['COLOR_0']).reshape(len(PA), -1)[m]).any(1).sum()) if 'COLOR_0' in a['attrs'] else 0
            ndif = int((np.asarray(a['attrs']['NORMAL'])[m] != np.asarray(b['attrs']['NORMAL'])[m]).any(1).sum())
            sd = 0.0
            if na == nb:
                for u, v in zip(a['targets'], b['targets']):
                    if m.any(): sd = max(sd, float(np.linalg.norm((u[m].astype(float) - v[m].astype(float)) * 1000, axis=1).max()))
            print('      part %d: %d rows (tip %d); places differ at %d, the largest %.3f mm%s; normals at %d; colours at %d; shapes\' largest difference %.3f mm' % (p, int(m.sum()), int((pb_ == p).sum()), len(r), mv[m].max() if m.any() else 0, (' rows %s' % r.tolist()[:14]) if 0 < len(r) <= 14 else '', ndif, cdif, sd))
    return a, b
print('(C) the piece\'s points: the model\'s files piece.rough.npz and piece.film.npz, as (B) says')
print('(D) the head\'s own pair each was built from: base from 708fd212 (rough 0ede6f9a, film ecafd11e); tip from 9deed3b5 (rough 0ede6f9a, film 657a61c8), by built/bytes.json')
print('   rough: the same file, 0ede6f9a: 0 differ'); print('   film: base %s %d B; tip %s %d B' % (sha('/tmp/pit/in/donnie-head.film.glb'), len(open('/tmp/pit/in/donnie-head.film.glb', 'rb').read()), sha('/tmp/l12/tipin.film.glb'), len(open('/tmp/l12/tipin.film.glb', 'rb').read())))
for n in ('head', 'teeth_upper', 'teeth_lower', 'eyeball_L', 'eyeball_R'): cmp_draw('/tmp/pit/in/donnie-head.film.glb', '/tmp/l12/tipin.film.glb', n, 'head\'s own film,', byparts=(n == 'head'))
for tier, pa, pb in (('rough', '/tmp/s113/base.rough.glb', '/tmp/t2d/pair/two.rough.glb'), ('film', '/tmp/s113/base.film.glb', '/tmp/t2d/pair/two.film.glb')):
    print('(E) the fitted %s files: base %s, tip %s' % (tier, sha(pa), sha(pb)))
    for n in ('head', 'teeth_upper', 'teeth_lower'): cmp_draw(pa, pb, n, 'fitted %s,' % tier, byparts=(n == 'head'))
