"""lines_jaw.py: the largest jawOpen any line's face file holds, read from a checkout's public/faces/*.json (no render).

    python3 lines_jaw.py --root CHECKOUT [--man Donnie] --report R.json

Each file is one line; its "curves" hold a shape's weight a frame as bytes in base64, or one whole number for a shape that stands still; a
weight is the byte over 255 (src/faces/performance.ts reads them the same way). It says the largest jawOpen over all files and over the files
of --man, the file and the frame it stands in, the other shapes over 0.05 at that frame, and the largest for each man.
"""
import argparse, base64, glob, json, os
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--man', default='Donnie'); ap.add_argument('--report', required=True); a = ap.parse_args()
at = lambda c, i: (c / 255.0) if isinstance(c, (int, float)) else (c[min(i, len(c) - 1)] / 255.0 if len(c) else 0.0)
best = {}; read = 0; unread = []
for p in sorted(glob.glob(os.path.join(a.root, 'public/faces/*.json'))):
    try:
        d = json.load(open(p)); cur = {k: (v if isinstance(v, (int, float)) else base64.b64decode(v)) for k, v in d['curves'].items()}
    except Exception: unread.append(os.path.basename(p)); continue
    read += 1; j = cur.get('jawOpen')
    if j is None: continue
    i = 0 if isinstance(j, (int, float)) else max(range(len(j)), key=lambda t: j[t]) if len(j) else 0; v = at(j, i)
    for key in ('all', d.get('man', '?')):
        if v > best.get(key, dict(jawOpen=-1))['jawOpen']: best[key] = dict(jawOpen=round(v, 4), byte=round(v * 255), file=os.path.basename(p), kind=d.get('kind'), frame=i, othersOver0_05={k: round(at(c, i), 3) for k, c in cur.items() if k != 'jawOpen' and at(c, i) > 0.05})
out = dict(tool='pipeline/heads/donnie/tripo/lines_jaw.py', filesRead=read, filesThisToolCouldNotRead=len(unread), firstOfThose=unread[:5], largestOverAll=best.get('all'), largestForTheMan={a.man: best.get(a.man)}, largestByMan={k: v['jawOpen'] for k, v in sorted(best.items()) if k != 'all'})
json.dump(out, open(a.report, 'w'), indent=1); print(json.dumps(out))
