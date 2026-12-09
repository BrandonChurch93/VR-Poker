"""roomread.py <fit json> <tier> <label=fitted head.glb> ...   B5244 (4), bar (F5m) of BARS_l.md, written before the build.
On each fitted head file, in every face fit_mouth.py's room is made for (flesh.sweep_faces(names, fit): rest, each driven shape at its largest weight, the
pairs, the recipe's whole faces), the points of the teeth, the tongue and the gums (_PART 1 to 4) that stand in the flesh (flesh.flesh_mask against the
triangles of the skin and the hollow, _PART 0 and 5: the tool's own test, the one make_room steps the piece by). Files alone; nothing is changed.
The fit tool's own flesh.py is read from the folder named by VTOOL (the tool the files were fitted with) or from this tree. Last line JSON."""
import sys, os, json, numpy as np
T = os.environ.get('VTOOL', __file__.rsplit('/pipeline/', 1)[0]) + '/pipeline/mouth'; sys.path.insert(0, T)
import glbio, flesh
fit = json.load(open(sys.argv[1])); tier = sys.argv[2]; fit = {**fit, **fit.get(tier, {})}
res = {}; order = []
for a in sys.argv[3:]:
    lab, p = a.split('=', 1); g, b = glbio.load(p); d = glbio.read_draw(g, b, 'head')
    P0 = d['attrs']['POSITION'].astype(np.float64); F = d['idx']; part = np.rint(d['attrs']['_PART'].reshape(-1)).astype(int); names = d['names']; S = d['targets']
    soft = F[np.isin(part[F[:, 0]], (0, 5))]; hard = np.nonzero(np.isin(part, (1, 2, 3, 4)))[0]
    out = {}
    for nm, f in flesh.sweep_faces(names, fit).items():
        ws = [(names.index(k), w) for k, w in f.items() if k in names and w > 0]
        if nm != 'rest' and not ws:
            continue
        P = P0.copy()
        for i, w in ws:
            P = P + w * S[i]
        m = flesh.flesh_mask(P, soft, P[hard]); out[nm] = {'points': int(m.sum()), 'byPart': {str(q): int((part[hard[m]] == q).sum()) for q in (1, 2, 3, 4) if (part[hard[m]] == q).any()}}
        if nm not in order: order.append(nm)
    res[lab] = out
labs = list(res)
print(f"faces read {len(order)}; hard points in the flesh, face by face: " + ' / '.join(labs))
for nm in order:
    c = [res[l].get(nm, {}).get('points', 0) for l in labs]
    if any(c):
        print(f"  {nm}: " + ' / '.join(f"{x}" + (f" {res[l][nm]['byPart']}" if x else '') for x, l in zip(c, labs)))
print("faces with none in any file: " + str(sum(1 for nm in order if not any(res[l].get(nm, {}).get('points', 0) for l in labs))))
base = labs[0]
for l in labs[1:]:
    more = [nm for nm in order if res[l].get(nm, {}).get('points', 0) > res[base].get(nm, {}).get('points', 0)]
    print(f"{l}: faces with more than {base}: {len(more)}" + (f" ({', '.join(more)})" if more else '') + f"; sum {sum(v['points'] for v in res[l].values())} against {sum(v['points'] for v in res[base].values())}")
print(json.dumps({l: {nm: v['points'] for nm, v in res[l].items() if v['points']} for l in labs}))
