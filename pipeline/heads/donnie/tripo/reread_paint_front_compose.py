#!/usr/bin/env python3
"""reread_paint_front_compose.py: lays reread_paint_front.sh's five reports of each tier into mustache_seen_at_the_laugh.json (B3437 (2)).

    python3 -B reread_paint_front_compose.py --runs DIR --tags rough=rough.new,film=film.new [--write]

DIR holds TAG.rest.json, TAG.laugh.json, TAG.before.json, TAG.fcd7.json and TAG.his.json (paint_front.py's reports). Each tier's entry is
built again by rule from the reports: rest and laugh are the report's 'dark paint on the head draw's triangles that own texels in the whole
box'; laughAsPartsOfRest is the laugh's mm2, width and mean height over the middle half, each over rest's (3 decimals); the two older
mixes the same way against the same rest; paintAtRestAgainstBrandonsFile is the fifth report's box, step, bars and 'his' block with the
head file's dark places beside it where the json keeps them. Every key the json's entry holds must be one the rule fills, else it stops.
Says per tier how many values differ from the json as it stood. Without --write it writes nothing. It judges nothing."""
import argparse, json, os, sys
ap = argparse.ArgumentParser(); ap.add_argument('--runs', required=True); ap.add_argument('--tags', required=True); ap.add_argument('--write', action='store_true'); ap.add_argument('--read-again', default=''); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, 'mustache_seen_at_the_laugh.json'); J = json.load(open(P)); K = 'darkPaintOnTheHeadDrawsTrianglesThatOwnTexelsInTheWholeBox'
def diffs(x, y, p=''):
    if isinstance(x, dict) and isinstance(y, dict):
        out = []
        for k in sorted(set(x) | set(y)): out += [(p + '/' + k, 'only in one')] if (k in x) != (k in y) else diffs(x[k], y[k], p + '/' + k)
        return out
    if isinstance(x, list) and isinstance(y, list) and len(x) == len(y): return [d for i, (u, v) in enumerate(zip(x, y)) for d in diffs(u, v, p + '/%d' % i)]
    return [] if x == y else [(p, x, y)]
parts = lambda l, r: dict(mm2=round(l['mm2'] / r['mm2'], 3), width=round(l['widthMm'] / r['widthMm'], 3), meanHeightOverTheMiddleHalf=round(l['meanHeightMmOverTheMiddleHalfOfTheWidth'] / r['meanHeightMmOverTheMiddleHalfOfTheWidth'], 3))
for t, tag in (x.split('=') for x in a.tags.split(',')):
    R = {n: json.load(open(os.path.join(a.runs, '%s.%s.json' % (tag, n)))) for n in ('rest', 'laugh', 'before', 'fcd7', 'his')}; e = J['tiers'][t]; rest = R['rest']['headFile'][K]
    n = dict(headSha256=R['rest']['headSha256'], boxMm=R['rest']['boxMm'], stepMm=R['rest']['stepMm'], darkUnderLuminance=R['rest']['darkUnderLuminance'], laughShapes=R['laugh']['shapes'], drawsThatTookEachShape=R['laugh']['drawsThatTookEachShape'],
             rest=rest, laugh=R['laugh']['headFile'][K], laughAsPartsOfRest=parts(R['laugh']['headFile'][K], rest))
    for key, run in (('underTheMixHeHadBefore', 'before'), ('underThePeakOfFcd7ef3a6', 'fcd7')): n[key] = dict(laughShapes=R[run]['shapes'], laugh=R[run]['headFile'][K], laughAsPartsOfRest=parts(R[run]['headFile'][K], rest))
    if len({R[k]['headSha256'] for k in R}) != 1: sys.exit('%s: the five reports are not of one head file' % t)
    p = J['paintAtRestAgainstBrandonsFile'][t]; h = R['his']; m = {k: h[k] for k in ('headSha256', 'boxMm', 'darkBoxMm', 'stepMm', 'darkUnderLuminance', 'his')}
    for k in p:
        if k not in m and k in h.get('headFile', {}): m[k] = h['headFile'][k]
    if set(n) != set(e) or set(m) != set(p): sys.exit('%s: the json holds keys the rule does not fill: %s %s' % (t, sorted(set(e) ^ set(n)), sorted(set(p) ^ set(m))))
    d1 = diffs(e, n); d2 = diffs(p, m); print(t, 'tiers: %d values differ from the json as it stood; against his file: %d' % (len(d1), len(d2))); [print('  ', str(x)[:230]) for x in (d1 + d2)[:14]]
    J['tiers'][t] = n; J['paintAtRestAgainstBrandonsFile'][t] = m
if a.read_again: J['readAgain'] = (J.get('readAgain', '') + ' ' + a.read_again).strip()   # --read-again: a sentence added to the json's own account of its readings
if a.write: json.dump(J, open(P, 'w'), indent=1); print('written')
