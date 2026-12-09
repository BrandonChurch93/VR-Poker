#!/usr/bin/env python3
"""lay_a_corner_black_report_in_the_folders_json.py (second builder; B5032 (2)): lays ONE report of corner_black.py as the
reading tiers.rough of the folder's corner_black_on_the_page_26_3.json. It reads no picture and judges nothing.

    python3 -B lay_a_corner_black_report_in_the_folders_json.py REPORT.json FOLDER.json "SAYS"

The report is laid whole (corner_black.py's own keys, unchanged). The reading that stood in FOLDER.json goes under the new
reading's `before` (its head, still, checkout and counts, without its own `before`), and the top `readAgain` is written again:
`says` is SAYS then "Said before: " and the old says; `before` and `now` hold the two readings' counts. It refuses a report
whose pose is not you+widestSpeech, whose rows are not 2918 to 2920 or that holds no bagBeforeTheSkin.
"""
import sys, json

def counts(r):
    b = r.get('bagBeforeTheSkin') or {}
    return dict(ofThemOnTheRows=r['ofThemOnTheRows'], blackPx=r['blackPx'], boxPx=r['boxPx'], ofThemElsewhere=r['ofThemElsewhere'],
                bagBeforeTheSkinPx=b.get('px'), bagBeforeTheSkinBlackPx=b.get('blackPx'))

def main():
    rep, fold, says = sys.argv[1:4]
    r = json.load(open(rep)); d = json.load(open(fold)); old = d['tiers']['rough']
    assert r['pose'] == 'you+widestSpeech' and r['rows'] == [2918, 2919, 2920] and r.get('bagBeforeTheSkin') is not None, 'not the row\'s reading'
    ob = {k: old[k] for k in ('head', 'still', 'checkout', 'camera', 'px', 'blackPx', 'ofThemOnTheRows', 'ofThemElsewhere', 'theRowsPx', 'boxPx', 'cornerBoxPx', 'bagBeforeTheSkin') if k in old}
    new = dict(r); new['before'] = ob
    d['tiers']['rough'] = new
    ra = d.get('readAgain') or {}
    d['readAgain'] = dict(says=says + (' Said before: ' + ra['says'] if ra.get('says') else ''), before=dict(counts(old), headSha256=old['head']['sha256'], checkout=old.get('checkout')), now=counts(r))
    json.dump(d, open(fold, 'w'), indent=1)
    print('laid: head %s, on the rows %d (before %d), bag before the skin %s px (before %s)' % (r['head']['sha256'][:8], r['ofThemOnTheRows'], old['ofThemOnTheRows'], counts(r)['bagBeforeTheSkinPx'], counts(old)['bagBeforeTheSkinPx']))

if __name__ == '__main__': main()
