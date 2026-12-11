#!/usr/bin/env python3
"""kinds_and_the_words_of_their_notes_on_whose.py: a READER of words (B6402: an owner beside each kind). It changes nothing, judges
nothing, holds no bar.

    python3 -B kinds_and_the_words_of_their_notes_on_whose.py [--out r.json]

For each kind of red row in b6356/rows_red_by_value_grouped_by_what_moves_them.json (a kind is the start of its describe's name): the
describe's line in shapes.test.mjs, the note above it (from its opening comment mark, 60 lines at most), and the sentences of that note
that hold one of the words below. A kind with no such sentence is printed as SILENT. What it does not do: say whose a row is; the
sentences are printed for a man to read. The words: owner, builder, the lead's, second mouth, the faces', the light's, the men's, the
hair's, this head file, the head file's own, red by name, whose, B970, cannot say, not counted, to lay, to change, the mend."""
import argparse, json, os, re
H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H)
ap = argparse.ArgumentParser(); ap.add_argument('--out', default=''); a = ap.parse_args()
R = json.load(open(os.path.join(H, 'b6356/rows_red_by_value_grouped_by_what_moves_them.json'))); L = open(os.path.join(T, 'shapes.test.mjs')).read().split('\n')
desc = [(i, l) for i, l in enumerate(L) if l.startswith('describe(')]
pat = re.compile(r"owner|builder|the lead's|second mouth|the faces'|the light's|the men's|the hair's|this head file|head file's own|red by name|whose|B970|cannot say|not counted|to lay|to change|the mend", re.I)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/kinds_and_the_words_of_their_notes_on_whose.py', kinds=[])
for g, G in R['groups'].items():
    for s, v in G['starts'].items():
        hit = [(i, l) for i, l in desc if s[:34] in l]
        if not hit: out['kinds'].append(dict(group=g, kind=s, rows=v['count'], describeLine=None, sentences=[])); continue
        i = hit[0][0]; j = i - 1
        while j > 0 and not L[j].lstrip().startswith('/*') and i - j < 60: j -= 1
        note = ' '.join(x.strip(' */') for x in L[j:i])
        sents = [t.strip() for t in re.split(r'(?<=[.;])\s+', note) if pat.search(t)]
        out['kinds'].append(dict(group=g, kind=s, rows=v['count'], film=v['film'], rough=v['rough'], describeLine=i + 1, describesFound=len(hit), noteLines=[j + 1, i], sentences=sents))
silent = [k for k in out['kinds'] if not k['sentences']]
out['kindsInAll'] = len(out['kinds']); out['rowsInAll'] = sum(k['rows'] for k in out['kinds']); out['silentKinds'] = len(silent); out['silentRows'] = sum(k['rows'] for k in silent)
for k in out['kinds']: print('%2d | L%s | %s | %s' % (k['rows'], k['describeLine'], k['kind'][:52], 'SILENT' if not k['sentences'] else '%d sentences' % len(k['sentences'])))
print('kinds', out['kindsInAll'], 'rows', out['rowsInAll'], '| silent kinds', out['silentKinds'], 'rows', out['silentRows'])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
