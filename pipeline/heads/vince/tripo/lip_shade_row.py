"""lip_shade_row.py <work folder> <out record json> <commit> <changes> <game's commit> <sha256 of the drawer> <pair before the shade> <pair after it> [<out jpg>]
The row of lip_shade.py (lead's B3009 (1)), red when a count is over its bar of 0, both tiers:
 pxChangedOutsideTheBoxes: px of the laugh's lit still (lip_shade_row.sh drew it on both pairs) that differ at all between
  the pair before the shade and the pair after it and lie outside the two corners' boxes and the strip over the upper row
  (lip_crest_lit.json's boxes; lead's B2934, B2884: the boxes do not move);
 theLinesOwnPointsChanged: points of the head's skin behind the lips' line that share a triangle with the skin before it
  (by place, so both sides of a seam count) whose vertex colour differs between the two files (lead's B2956 (4)).
Also read, with no bar: the px that differ in each box, and the points changed that the file does not name as skin behind.
The picture, if asked for: a tier a row, before, after, and the px that differ at all in white on black. No word on it."""
# With LIP_SHADE_ROW_BY_FACE=1 (lead's B3669 (1) and B5318 (3), which take the place of B2934 and B2884 for this row) the boxes
# are not the json's as laid: each is cut again, a tier, by the face's own place on the still that is read (face_place.py: the
# mouth's corners and the upper row's ends found on <work>/paint/vince_<tier>_cam_laugh.png, the paint of the pair after the
# shade; lip_shade.py moves no point), and the places and the boxes as cut are written into the record. The row's bars do not
# move. Without the word nothing changes. Bars: scratch/lip_shade_row_by_face.bars.txt.
import sys, os, json, glob, struct, subprocess, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); K = json.load(open(os.path.join(HERE, 'lip_crest_lit.json')))
BYFACE = os.environ.get('LIP_SHADE_ROW_BY_FACE') == '1'; CUT = {}; NAMES4 = ('theLeftCornersFold', 'theRightCornersFold', 'overTheUpperRow', 'underTheLowerRow')
if BYFACE: sys.dont_write_bytecode = True; sys.path.insert(0, HERE); import face_place as FP
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; W = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}


def read(p):
    raw = open(p, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; ex = {**head.get('extras', {}), **mesh.get('extras', {})}
    def dense(i):
        ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]
        return np.frombuffer(raw, DT[ac['componentType']], ac['count'] * W[ac['type']], b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(-1, W[ac['type']])
    P = dense(pr['attributes']['POSITION']).astype(np.float64); part = dense(pr['attributes']['_PART']).ravel().round().astype(int); tris = dense(pr['indices']).reshape(-1, 3).astype(int)
    n = len(P); sb = np.zeros(n, bool); sb[np.array(ex['skinBehindTheLips'], int)] = True; sb &= part == 0
    return P, part, tris, sb, dense(pr['attributes']['COLOR_0']).copy()


def lines_own(P, part, tris, sb):
    """The skin behind's points that share a triangle with the skin before, places taken as one across a seam."""
    n = len(P); key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]
    mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]; on = np.zeros(n, bool); on[mixed.ravel()] = True
    return on[grp] & sbg[grp] & (part == 0)


if __name__ == '__main__':
    work, recp, commit, changes, gamec, sha, pa, pb = sys.argv[1:9]; outp = sys.argv[9] if len(sys.argv) > 9 else ''
    c = (380, 330, 860, 650); rows = {}; cells = []; red = []
    for t in ('film', 'rough'):
        fa = sorted(glob.glob('%s/a/vince_%s_cam_laugh*.png' % (work, t))); fb = sorted(glob.glob('%s/b/vince_%s_cam_laugh*.png' % (work, t))); assert len(fa) == 1 and len(fb) == 1, (fa, fb)
        A = np.asarray(Image.open(fa[0]).convert('RGB')).astype(int); B = np.asarray(Image.open(fb[0]).convert('RGB')).astype(int); d = np.abs(A - B).max(2); inb = np.zeros(d.shape, bool); per = {}
        here = FP.places('%s/paint/vince_%s_cam_laugh.png' % (work, t)) if BYFACE else None; BX = {nm: (FP.cut(K[nm]['boxPx'], here, FP.FIRST[t]) if BYFACE else K[nm]['boxPx']) for nm in NAMES4}; CUT[t] = {'places': here, 'boxes': BX}
        for nm in ('theLeftCornersFold', 'theRightCornersFold', 'overTheUpperRow', 'underTheLowerRow'):
            x0, y0, x1, y1 = BX[nm]; per[nm] = int((d[y0:y1, x0:x1] > 0).sum())
            if nm != 'underTheLowerRow': inb[y0:y1, x0:x1] = True
        o = (d > 0) & ~inb; ys, xs = np.nonzero(o)
        fpa, fpb = ('%s/vince-head.%s.glb' % (p, t) for p in (pa, pb)); P, part, tris, sb, ca = read(fpa); cb = read(fpb)[4]; lo = lines_own(P, part, tris, sb); chg = (ca != cb).any(1)
        rows[t] = {'pxChangedOutsideTheBoxes': int(o.sum()), 'ofThemByMoreThan8Of255': int((o & (d > 8)).sum()), 'theirBoxPx': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, 'greatestDifferenceOutsideOf255': int(d[o].max()) if o.any() else 0,
                   'theLinesOwnPoints': int(lo.sum()), 'theLinesOwnPointsChanged': int((lo & chg).sum()), 'barPx': 0, 'barPoints': 0, 'met': bool(o.sum() == 0 and (lo & chg).sum() == 0),
                   'noBar': {'pxChangedInEachBox': per, 'pxChangedAtAll': int((d > 0).sum()), 'pointsChanged': int(chg.sum()), 'pointsChangedThatTheFileDoesNotNameAsSkinBehind': int((chg & ~sb).sum())},
                   'filesBeforeAndAfter': [{'bytes': os.path.getsize(f), 'gitBlob': subprocess.check_output(['git', 'hash-object', f]).decode().strip()} for f in (fpa, fpb)]}
        if not rows[t]['met']: red.append('%s: %d px changed outside the boxes against 0, %d of the line\'s own points changed against 0' % (t, rows[t]['pxChangedOutsideTheBoxes'], rows[t]['theLinesOwnPointsChanged']))
        D = np.zeros(A.shape, np.uint8); D[d > 0] = 255; cells.append([Image.fromarray(X.astype(np.uint8)).crop(c) for X in (A, B, D)])
    if outp:
        w, h = c[2] - c[0], c[3] - c[1]; sheet = Image.new('RGB', (w * 3 + 16, h * 2 + 8), (40, 40, 40))
        for i, row in enumerate(cells):
            for j, im in enumerate(row): sheet.paste(im, (j * (w + 8), i * (h + 8)))
        sheet.save(outp, quality=90)
    rec = {'what': __doc__.split('\n', 1)[1].strip().replace('\n', ' '), 'commit': commit, 'changes': 'zero +changes' if str(changes) == '0' else '%s +changes' % changes, 'headMirrored': False, 'gamesCommit': gamec,
           'drawer': {'file': "the mouth's builder's proofb29.mjs, as mailed, copied into the scratch worktree's pipeline/mouth", 'sha256': sha}, 'still': K['still'], 'laugh': 'start tick 1,200, the still 60 ticks on; whether a blink stands in it: UNKNOWN',
           'boxesPx': {nm: K[nm]['boxPx'] for nm in ('theLeftCornersFold', 'theRightCornersFold', 'overTheUpperRow')}, 'pictureCutPx': list(c), 'rows': rows, 'notMet': red}
    if BYFACE: rec['boxesPx'] = {t: {nm: CUT[t]['boxes'][nm] for nm in NAMES4[:3]} for t in CUT}; rec['theBoxesCutAgainByTheFacesOwnPlaceOnTheStillRead'] = {'why': "lead's B3669 (1), B5318 (3); face_place.py", 'firstPlaces': FP.FIRST, **CUT}
    json.dump(rec, open(recp, 'w'), indent=1)
    for t in rows: print('lip_shade_row', t, 'px changed outside the boxes:', rows[t]['pxChangedOutsideTheBoxes'], '(by more than 8:', rows[t]['ofThemByMoreThan8Of255'], ') box', rows[t]['theirBoxPx'], "| the line's own points changed:", rows[t]['theLinesOwnPointsChanged'], 'of', rows[t]['theLinesOwnPoints'], '| in each box', rows[t]['noBar']['pxChangedInEachBox'])
    print('lip_shade_row: NOT MET: ' + '; '.join(red) if red else 'lip_shade_row: met'); sys.exit(1 if red else 0)
