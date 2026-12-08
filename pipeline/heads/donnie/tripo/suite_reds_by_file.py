#!/usr/bin/env python3
"""suite_reds_by_file.py: the suite's rows red by value, split by the reading file their block of shapes.test.mjs names first, set
against another run of the suite (B3459 (2)). It reads two ROWS.json written by suite_rows.py (both with `says`) and the test file; it
runs nothing and judges nothing.

    python3 -B suite_reds_by_file.py --now ROWS.json --there ROWS_THERE.json --out r.json

A row's file: the test file is cut at each line that starts with `describe(`; a row belongs to the block whose title its name starts
with (the longest; `${...}` in a title stands for any letters); the block's files are the .json names written in the block's lines that are not comment
lines, in the order met; the row is counted under the first (a block that reads the head file alone names none). A row's number and bar: the first line of its failure, `expected A to be ... B`.
timesTheBar: A / B for a bar that is a top, B / A for a bar that is a floor, A itself when the bar is 0, none when A or B is no number.
Against THERE, each row red by value now is one of: sameAmountThere (red by value there, the same first line), otherAmountThere (red
by value there, another first line; both written), redThereOnAnOlderReading (red there because the reading was of another head file or
missing: no amount of that folder's head file stands there), notRedThere. Files are written by their worst row's timesTheBar, greatest
first (rows with none last, by count); rows inside a file likewise."""
import argparse, json, os, re
ap = argparse.ArgumentParser(); ap.add_argument('--now', required=True); ap.add_argument('--there', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); now = json.load(open(a.now)); th = json.load(open(a.there)); key = lambda n: re.split(r'sha256 ', n)[0][:200]
blocks = []; cur = None
for l in open(os.path.join(H, 'shapes.test.mjs')).read().split('\n'):
    m = re.match(r'describe\((["`\'])(.*?)\1\s*,', l)
    if m:
        t = m.group(2).replace('\\"', '"').replace("\\'", "'"); cur = dict(title=t, rx=re.compile('^' + '.*?'.join(re.escape(p) for p in re.split(r'\$\{[^}]*\}', t))), files=[]); blocks.append(cur)
    if cur and not re.match(r'\s*(\*|/\*|//)', l):
        for j in re.findall(r'([A-Za-z0-9_.${}]+\.json)', l):
            if j not in cur['files']: cur['files'].append(j)
def block(name):
    c = [b for b in blocks if b['rx'].match(name)]; return max(c, key=lambda b: len(b['title'])) if c else None
num = lambda s: float(s) if re.fullmatch(r'[-+]?[0-9.]+(e-?[0-9]+)?', s) else None
def amount(s):
    m = re.search(r"expected (\S+) to be (less than or equal to|greater than or equal to|less than|greater than|close to|at most|at least)? ?(\S+)", s)
    if not m: return None, None, None
    A, B = num(m.group(1).strip("'")), num(m.group(3).strip("',"))
    if A is None or B is None: return A, B, None
    kind = m.group(2) or ''
    t = abs(A) if B == 0 else (A / B if 'less' in kind or 'most' in kind else (B / A if ('greater' in kind or 'least' in kind) and A != 0 else None))
    return A, B, (round(t, 3) if t is not None else None)
tv = {key(x['name']): x['says'] for x in th['failedByValue']}; to = {key(x['name']) for x in th['failedWithNoReadingOfThisFile']}   # by the name up to its first 'sha256 ' or 200 letters
tvn = {x['name']: x['says'] for x in th['failedByValue']}; ton = {x['name'] for x in th['failedWithNoReadingOfThisFile']}   # by the whole name, taken first where it is found there
files = {}
for x in now['failedByValue']:
    b = block(x['name']); f = (b['files'][0] if b and b['files'] else 'no reading file named in the block'); k = key(x['name']); A, B, t = amount(x['says'])
    n = x['name']; says_there = tvn[n] if n in tvn else None if n in ton else tv.get(k)
    st = 'sameAmountThere' if says_there == x['says'] else 'otherAmountThere' if says_there is not None else 'redThereOnAnOlderReading' if (n in ton or k in to) else 'notRedThere'
    r = dict(row=x['name'][len(b['title']):].strip() if b else x['name'], says=x['says'], number=A, bar=B, timesTheBar=t, there=st)
    if st == 'otherAmountThere': r['saysThere'] = says_there
    e = files.setdefault(f, dict(file=f, block=b['title'] if b else None, blocks=[], rows=[])); e['rows'].append(r)
    if b and b['title'] not in e['blocks']: e['blocks'].append(b['title'])
out = []
for e in files.values():
    e['rows'].sort(key=lambda r: -(r['timesTheBar'] if r['timesTheBar'] is not None else -1)); w = e['rows'][0]; e.pop('block')
    e.update(redByValue=len(e['rows']), worstTimesTheBar=w['timesTheBar'], **{s: sum(1 for r in e['rows'] if r['there'] == s) for s in ('sameAmountThere', 'otherAmountThere', 'redThereOnAnOlderReading', 'notRedThere')})
    out.append(dict(file=e['file'], redByValue=e['redByValue'], worstTimesTheBar=e['worstTimesTheBar'], sameAmountThere=e['sameAmountThere'], otherAmountThere=e['otherAmountThere'], redThereOnAnOlderReading=e['redThereOnAnOlderReading'], notRedThere=e['notRedThere'], blocks=e['blocks'], rows=e['rows']))
out.sort(key=lambda e: (-(e['worstTimesTheBar'] if e['worstTimesTheBar'] is not None else -1), -e['redByValue']))
doc = dict(tool='pipeline/heads/donnie/tripo/suite_reds_by_file.py', now=dict(rough=now['rough'], film=now['film'], rows=now['rows'], failed=now['failed'], failedByWhy=now['failedByWhy']), there=dict(rough=th['rough'], film=th['film'], folderRead=th['folderRead'], rows=th['rows'], failed=th['failed'], failedByWhy=th['failedByWhy']),
           redByValueNow=len(now['failedByValue']), **{s: sum(e[s] for e in out) for s in ('sameAmountThere', 'otherAmountThere', 'redThereOnAnOlderReading', 'notRedThere')}, files=out)
json.dump(doc, open(a.out, 'w'), indent=1)
print('red by value now', doc['redByValueNow'], '| same amount there', doc['sameAmountThere'], '| other amount there', doc['otherAmountThere'], '| red there on an older reading', doc['redThereOnAnOlderReading'], '| not red there', doc['notRedThere'], '| files', len(out))
for e in out: print('%3d' % e['redByValue'], 'x%s' % e['worstTimesTheBar'], 'same %d other %d older %d' % (e['sameAmountThere'], e['otherAmountThere'], e['redThereOnAnOlderReading']), e['file'][:60])
