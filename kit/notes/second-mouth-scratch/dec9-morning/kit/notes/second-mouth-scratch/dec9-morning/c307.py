# c307.py <limit> <label> heads <glb A> <glb B> <glb C> <points of A, commas>
# c307.py <limit> <label> fit <name of commit X> <tree json of X> <thin tree of X> <clone> <commit Y> <path> [<path> ...]
# By file, read only (B7513 (3)). Two modes, each run alone, once.
# heads: for each of three kept head files: sha256, rows, rows by _PART, the loop points by the page tool's own rule
#  (c218.gen.mjs lines 121 to 130: a skin row, _PART 0, whose rest place rounded at 1e5 is also a piece row's, _PART over 0),
#  the loop point of least rest x and of greatest. Then for each point given (a skin row of A): its rest place in A, B, C;
#  the piece rows at that place in A; where those same rows lie in B and in C; the nearest piece row to that skin row in B, in C.
#  No head file is written or changed.
# fit: for each path: its git blob id at commit X (from the tree json), the file in the thin tree with its id counted from its bytes,
#  its id at commit Y (git rev-parse in the clone, no fetch), and the lines that differ (X against Y).
#  A text not held on disk is read by gh api into /tmp/l99/c307get.<label>/ alone.
# Nothing is written but the print (and, in fit, a text got by gh api). Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib, os, subprocess, difflib
LIM = int(sys.argv[1]); LAB = sys.argv[2]; MODE = sys.argv[3]
full = '/tmp/l99/c307py.%s.full.txt' % LAB
if os.path.exists(full): print('c307.py: label %s used; nothing run.' % LAB); sys.exit(3)
out = []
def P(s): out.append(s)
def done(rc):
    open(full, 'w').write('\n'.join(out) + '\n')
    for s in out[:LIM]: print(s[:330])
    print('c307.py: %d lines left out of this print; all %d lines in %s; exit %d' % (max(0, len(out) - LIM), len(out), full, rc))
    sys.exit(rc)

if MODE == 'heads':
    import numpy as np
    CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
    NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
    def view(js, bn, bvi, off, ct, n, count):
        bv = js['bufferViews'][bvi]; f, sz = CT[ct]; base = bv.get('byteOffset', 0) + off; stride = bv.get('byteStride') or sz * n
        r = np.zeros((count, n))
        for k in range(n): r[:, k] = np.ndarray((count,), dtype=np.dtype('<' + f), buffer=bn, offset=base + k * sz, strides=(stride,))
        return r
    def acc(js, bn, ai):
        a = js['accessors'][ai]; n = NC[a['type']]
        r = view(js, bn, a['bufferView'], a.get('byteOffset', 0), a['componentType'], n, a['count']) if 'bufferView' in a else np.zeros((a['count'], n))
        if 'sparse' in a:
            s = a['sparse']
            idx = view(js, bn, s['indices']['bufferView'], s['indices'].get('byteOffset', 0), s['indices']['componentType'], 1, s['count'])[:, 0].astype(int)
            r[idx] = view(js, bn, s['values']['bufferView'], s['values'].get('byteOffset', 0), a['componentType'], n, s['count'])
        return r
    def head_of(path):
        b = open(path, 'rb').read(); sha = hashlib.sha256(b).hexdigest()[:12]
        off = 12; js = None; bn = None
        while off < len(b):
            ln, ty = struct.unpack_from('<II', b, off); off += 8
            ch = b[off:off + ln]; off += ln
            if ty == 0x4E4F534A: js = json.loads(ch.decode('utf8'))
            elif ty == 0x004E4942 and bn is None: bn = ch
        best = None
        for m in js['meshes']:
            for p in m['primitives']:
                at = p['attributes']
                if 'POSITION' in at and p.get('targets'):
                    n = js['accessors'][at['POSITION']]['count']
                    if best is None or n > best[0]: best = (n, p, m)
        n, p, m = best
        pos = acc(js, bn, p['attributes']['POSITION'])
        prt = np.floor(acc(js, bn, p['attributes']['_PART'])[:, 0] + 0.5).astype(int) if '_PART' in p['attributes'] else None
        return {'path': path, 'sha': sha, 'bytes': len(b), 'pos': pos, 'prt': prt, 'used': js.get('extensionsUsed') or []}
    names = ['A', 'B', 'C']; H = {}
    pts = [int(x) for x in sys.argv[7].split(',') if x.strip()]
    for nm, path in zip(names, sys.argv[4:7]):
        try:
            h = head_of(path)
        except Exception as e:
            P('%s %s: NOT READ (%s: %s)' % (nm, path, type(e).__name__, str(e)[:160])); done(4)
        if h['prt'] is None:
            P('%s %s: sha256 %s holds no _PART in its draw of most rows: NOT READ.' % (nm, path, h['sha'])); done(4)
        pos = h['pos']; prt = h['prt']
        key = np.floor(pos * 1e5 + 0.5).astype(np.int64)
        kt = [tuple(int(v) for v in key[i]) for i in range(len(pos))]
        at = {}
        for i in range(len(pos)):
            if prt[i] > 0: at.setdefault(kt[i], []).append(i)
        loop = [i for i in range(len(pos)) if prt[i] == 0 and kt[i] in at]
        ia = -1; ib = -1
        for i in loop:
            if ia < 0 or pos[i, 0] < pos[ia, 0]: ia = i
            if ib < 0 or pos[i, 0] > pos[ib, 0]: ib = i
        parts = {}
        for v in prt: parts[int(v)] = parts.get(int(v), 0) + 1
        h.update({'kt': kt, 'at': at, 'loop': loop, 'ia': ia, 'ib': ib, 'piece': np.array([i for i in range(len(pos)) if prt[i] > 0], dtype=int)})
        H[nm] = h
        P('%s %s: sha256 %s, %d bytes, %d rows; rows by _PART %s; LOOP POINTS %d; least rest x at row %d, greatest at row %d.' % (
            nm, path, h['sha'], h['bytes'], len(pos), ' '.join('%d:%d' % (k, parts[k]) for k in sorted(parts)), len(loop), ia, ib))
    A, B, C = H['A'], H['B'], H['C']
    sA, sB, sC = set(A['loop']), set(B['loop']), set(C['loop'])
    def lst(s): return ' '.join(str(x) for x in sorted(s)) or 'none'
    P("LOOP, by row number: in A not in B: %d (%s); in A not in C: %d (%s); in B not in A: %d; in C not in A: %d." % (
        len(sA - sB), lst(sA - sB), len(sA - sC), lst(sA - sC), len(sB - sA), len(sC - sA)))
    P('THE POINTS GIVEN: %d (%s); each a loop point of A: %d; the set equals A not in B: %s; equals A not in C: %s.' % (
        len(pts), lst(pts), sum(1 for p in pts if p in sA), 'YES' if set(pts) == sA - sB else 'NO', 'YES' if set(pts) == sA - sC else 'NO'))
    def mm(u, v): return float(np.sqrt(((u - v) ** 2).sum())) * 1000.0
    skin_same = {'B': 0, 'C': 0}; skin_far = {'B': 0.0, 'C': 0.0}
    met_all = []; pt_all_differ = {'B': 0, 'C': 0}; pt_some_differ = {'B': 0, 'C': 0}
    piece_same = {'B': 0, 'C': 0}; piece_part = {'B': 0, 'C': 0}; piece_far = {'B': 0.0, 'C': 0.0}; piece_near = {'B': 1e9, 'C': 1e9}
    near_lo = {'B': 1e9, 'C': 1e9}; near_hi = {'B': 0.0, 'C': 0.0}
    lines1 = []; lines2 = []
    for p in pts:
        if p >= len(A['pos']) or A['prt'][p] != 0:
            lines1.append('point %d: no skin row of A: NOT READ.' % p); continue
        pa = A['pos'][p]; met = A['at'].get(A['kt'][p], [])
        met_all += met
        s = 'point %d: A rest place %.2f, %.2f, %.2f mm; piece rows met in A: %s.' % (p, pa[0] * 1000, pa[1] * 1000, pa[2] * 1000,
            ', '.join('%d (_PART %d)' % (q, A['prt'][q]) for q in met) or 'none')
        t = '   point %d:' % p
        for nm in ('B', 'C'):
            F = H[nm]
            if p >= len(F['pos']):
                s += ' %s: no row %d.' % (nm, p); continue
            d = mm(F['pos'][p], pa); same = F['kt'][p] == A['kt'][p]
            if same and F['prt'][p] == 0: skin_same[nm] += 1
            skin_far[nm] = max(skin_far[nm], d)
            s += ' %s row %d: _PART %d, %.4f mm from A (%s).' % (nm, p, F['prt'][p], d, 'same place' if same else 'OTHER place')
            nd = 0; parts_t = []
            for q in met:
                if q >= len(F['pos']):
                    parts_t.append('%d: no such row' % q); nd += 1; continue
                dq = mm(F['pos'][q], A['pos'][q]); ds = mm(F['pos'][q], F['pos'][p]); sameq = F['kt'][q] == A['kt'][q]
                if F['prt'][q] == A['prt'][q]: piece_part[nm] += 1
                if sameq: piece_same[nm] += 1
                else: nd += 1
                piece_far[nm] = max(piece_far[nm], dq); piece_near[nm] = min(piece_near[nm], dq)
                parts_t.append('%d (_PART %d) %.4f mm from its place in A, %.4f mm from %s skin row %d' % (q, F['prt'][q], dq, ds, nm, p))
            if met and nd == len(met): pt_all_differ[nm] += 1
            if met and nd > 0: pt_some_differ[nm] += 1
            pc = F['piece']
            if len(pc):
                dd = np.sqrt(((F['pos'][pc] - F['pos'][p]) ** 2).sum(axis=1)) * 1000.0; j = int(dd.argmin())
                near_lo[nm] = min(near_lo[nm], float(dd[j])); near_hi[nm] = max(near_hi[nm], float(dd[j]))
                t += ' in %s: %s; nearest piece row to skin row %d: %d (_PART %d) at %.4f mm.' % (nm, '; '.join(parts_t) or 'no piece row met in A', p, int(pc[j]), F['prt'][int(pc[j])], float(dd[j]))
        lines1.append(s); lines2.append(t)
    M = len(met_all); n = len(pts)
    for nm, word in (('B', 'm1'), ('C', 'the standing film')):
        P('TOTALS A against %s (%s), mm = file units times 1000: SKIN rows at the same place, _PART 0: %d of %d (greatest %.4f mm). PIECE rows met in A: %d; in %s the same row number is of the same _PART: %d; at the same place: %d; at another: %d (least %.4f, greatest %.4f mm).' % (
            nm, word, skin_same[nm], n, skin_far[nm], M, nm, piece_part[nm], piece_same[nm], M - piece_same[nm],
            0.0 if piece_near[nm] > 1e8 else piece_near[nm], piece_far[nm]))
        P('   POINTS whose met piece rows all lie elsewhere in %s: %d of %d; some: %d. Nearest piece row to the %d skin rows in %s: %.4f to %.4f mm.' % (
            nm, pt_all_differ[nm], n, pt_some_differ[nm], n, nm, 0.0 if near_lo[nm] > 1e8 else near_lo[nm], near_hi[nm]))
    P('FORECAST (b7504.paper.txt): skin rows the same 12 of 12 (A against B); piece rows differ 12 of 12.')
    P('PIECE ROWS MET IN A, all: %s.' % (', '.join('%d (_PART %d)' % (q, A['prt'][q]) for q in sorted(set(met_all))) or 'none'))
    for s in lines1: P(s)
    for s in lines2: P(s)
    done(0)

if MODE == 'fit':
    XN, TJ, THIN, CLONE, Y = sys.argv[4:9]; paths = sys.argv[9:]
    env = dict(os.environ); env['GIT_NO_LAZY_FETCH'] = '1'
    def run(cmd):
        try:
            r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20, env=env)
            return r.returncode, r.stdout, r.stderr.decode('utf8', 'replace')[:160]
        except Exception as e:
            return 99, b'', '%s: %s' % (type(e).__name__, str(e)[:120])
    def gid(b): return hashlib.sha1(b'blob %d\x00' % len(b) + b).hexdigest()
    ids = {}
    def walk(o):
        if isinstance(o, dict):
            if 'path' in o and 'sha' in o and o.get('type', 'blob') == 'blob': ids[o['path']] = o['sha']
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    try: walk(json.load(open(TJ)))
    except Exception as e:
        P('tree json %s: NOT READ (%s: %s)' % (TJ, type(e).__name__, str(e)[:160])); done(4)
    P('X = %s by its list %s (%d blobs); Y = %s in the store of %s (no fetch). Thin tree of X: %s.' % (XN, TJ, len(ids), Y, CLONE, THIN))
    gd = '/tmp/l99/c307get.%s' % LAB
    def gh_blob(i, tag):
        rc, o, e = run(['gh', 'api', '-H', 'Accept: application/vnd.github.raw', 'repos/BrandonChurch93/VR-Poker/git/blobs/%s' % i])
        if rc == 0 and gid(o) == i:
            os.makedirs(gd, exist_ok=True); open(os.path.join(gd, tag), 'wb').write(o); return o
        return None
    differ = 0; head = []; body = []
    for pth in paths:
        tag = pth.replace('/', '__')
        ix = ids.get(pth); bx = None; howx = 'NOT READ'
        if ix:
            f = os.path.join(THIN, pth)
            if os.path.isfile(f):
                b = open(f, 'rb').read()
                if gid(b) == ix: bx = b; howx = 'the thin tree file, its id counted from its bytes AGREES'
                else: howx = 'the thin tree file counts %s: DIFFERS from the list' % gid(b)[:8]
            if bx is None:
                rc, o, e = run(['git', '-C', CLONE, 'cat-file', '-p', ix])
                if rc == 0 and gid(o) == ix: bx = o; howx = 'the clone store, id counted from the bytes AGREES'
            if bx is None:
                o = gh_blob(ix, 'X__' + tag)
                if o is not None: bx = o; howx = 'gh api into %s, id counted from the bytes AGREES' % gd
        rc, o, e = run(['git', '-C', CLONE, 'rev-parse', '%s:%s' % (Y, pth)])
        iy = o.decode().strip() if rc == 0 else None; by = None; howy = 'NOT READ (%s)' % e
        if iy:
            rc, o, e = run(['git', '-C', CLONE, 'cat-file', '-p', iy])
            if rc == 0 and gid(o) == iy: by = o; howy = 'the clone store, id counted from the bytes AGREES'
            else:
                o = gh_blob(iy, 'Y__' + tag)
                if o is not None: by = o; howy = 'gh api into %s, id counted from the bytes AGREES' % gd
                else: howy = 'id by rev-parse; text NOT READ'
        head.append('%s: at X id %s (%s); at Y id %s (%s).' % (pth, (ix or 'NOT IN THE LIST')[:12], howx, (iy or 'NONE')[:12], howy))
        if ix and iy and ix == iy:
            head.append('   %s: THE SAME FILE at X and Y by git id; 0 lines differ.' % pth); continue
        if bx is None or by is None:
            head.append('   %s: lines that differ NOT READ.' % pth)
            if ix and iy: differ += 1
            continue
        differ += 1
        lx = bx.decode('utf8', 'replace').split('\n'); ly = by.decode('utf8', 'replace').split('\n')
        ops = [o for o in difflib.SequenceMatcher(None, ly, lx, autojunk=False).get_opcodes() if o[0] != 'equal']
        ny = sum(o[2] - o[1] for o in ops); nx = sum(o[4] - o[3] for o in ops)
        head.append('   %s DIFFERS: Y %d lines, X %d lines; %d places; lines of Y not in X: %d; lines of X not in Y: %d.' % (pth, len(ly), len(lx), len(ops), ny, nx))
        head.append('   places (Y lines / X lines): ' + '; '.join('%s / %s' % (
            ('%d to %d' % (o[1] + 1, o[2])) if o[2] > o[1] else 'after %d' % o[1], ('%d to %d' % (o[3] + 1, o[4])) if o[4] > o[3] else 'after %d' % o[3]) for o in ops[:60]) + ('; and %d more' % (len(ops) - 60) if len(ops) > 60 else ''))
        for o in ops:
            for k in range(o[1], o[2]): body.append('   %s Y %d: %s' % (os.path.basename(pth), k + 1, ly[k][:200]))
            for k in range(o[3], o[4]): body.append('   %s X %d: %s' % (os.path.basename(pth), k + 1, lx[k][:200]))
    P('FILES THAT DIFFER between X and Y by git id: %d of %d. FORECAST (b7504.paper.txt): at least one.' % (differ, len(paths)))
    for s in head: P(s)
    for s in body: P(s)
    done(0)

print('c307.py: mode %s not known; nothing run.' % MODE); sys.exit(2)
