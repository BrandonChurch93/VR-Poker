#!/usr/bin/env python3
"""red_rows_whose_note_says_cannot_say.py: a READER of words (B6402: "nothing is built ... until the one page has no row whose
owner the notes cannot say"). It changes nothing, judges nothing, holds no bar.

    python3 -B red_rows_whose_note_says_cannot_say.py [--rows rhf6/unit_by_value/standing_folder.rows.json] [--out r.json]

For every line of shapes.test.mjs that holds the words "cannot say" or "does not say whose": the describe that follows it, the
sentence from those words to its full stop (three lines read), and the rows of --rows' failedByValue whose name begins with that
describe's name (its first 60 letters). What it does not do: read what the sentence means. A sentence may speak of the look alone
("how the rim looks"); the reader prints it whole so that a man can tell."""
import argparse, json, os, re
H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H)
ap = argparse.ArgumentParser(); ap.add_argument('--rows', default=os.path.join(H, 'rhf6/unit_by_value/standing_folder.rows.json')); ap.add_argument('--out', default=''); a = ap.parse_args()
L = open(os.path.join(T, 'shapes.test.mjs')).read().split('\n'); R = json.load(open(a.rows)); red = R['failedByValue']
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/red_rows_whose_note_says_cannot_say.py', rows=os.path.relpath(a.rows, T), rough=R.get('rough'), film=R.get('film'), redByValue=len(red), notes=[])
for i, l in enumerate(L):
    for words in ('cannot say', 'does not say whose'):
        if words not in l: continue
        j = i
        while j < len(L) and not L[j].startswith('describe('): j += 1
        name = L[j][10:].split('", ()')[0] if j < len(L) else ''
        txt = ' '.join(x.strip(' *') for x in L[i:i + 3]); m = re.search(re.escape(words) + r'[^.]*\.', txt)
        mine = [x['name'] for x in red if x['name'].startswith(name[:60])]
        out['notes'].append(dict(line=i + 1, words=words, describe=name, sentence=m.group(0) if m else txt[:300], redRows=len(mine), film=sum(1 for n in mine if ' film' in n[len(name):len(name) + 12] or n[len(name):].lstrip().startswith('film')), rough=sum(1 for n in mine if n[len(name):].lstrip().startswith('rough'))))
out['redRowsUnderSuchANote'] = sum(n['redRows'] for n in out['notes'])
for n in out['notes']: print('L%d | red rows %d | %s | %s' % (n['line'], n['redRows'], n['describe'][:64], n['sentence'][:150]))
print('notes', len(out['notes']), '| red rows under such a note', out['redRowsUnderSuchANote'], 'of', len(red))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
