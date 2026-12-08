#!/usr/bin/env python3
"""card_list.py: Donnie's list on the card, taken out of the joiner's reader's report (glmem.mjs --all --out R.json, run in a merge's checkout).

    python3 card_list.py GLMEM.json --film FILM.glb --rough ROUGH.glb --merge "words that say which merge" --out CARD.json

Nothing is measured here: every number is the reader's own. It keeps Donnie's own pictures (name, size, levels, MB), the shapes' pictures,
the owners' sums, the whole against the budget, and says both head files' sha256 and bytes.
"""
import argparse, hashlib, json, os
ap = argparse.ArgumentParser(); ap.add_argument('glmem')
for k in ('film', 'rough', 'merge', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); r = json.load(open(a.glmem))
f = lambda p: dict(sha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), bytes=os.path.getsize(p))
mine = [{k: x.get(k) for k in ('name', 'size', 'levels', 'mb', 'format', 'source', 'drawn', 'where')} for x in r['list'] if x.get('owner') == 'Donnie']
card = dict(what='the card read on ' + a.merge + ', the rough tier, the joiner\'s reader (glmem.mjs --all): Donnie\'s own pictures with name, size, levels and MB; the shapes\' pictures; the owners\' sums; the whole',
            tool='pipeline/heads/donnie/tripo/card_list.py', mergeCommit=r['commit'], headFiles=dict(film=f(a.film), rough=f(a.rough)), budgetMb=r['budgetMb'], wholeMb=r['wholeMb'],
            texturesMb=r['texturesMb'], renderbuffersMb=r['renderbuffersMb'], hookError=r['hookError'], unknownFormats=r['unknownFormats'], donniesPictures=mine,
            donniesSumMb=next((o for o in r['byOwner'] if o.get('owner') == 'Donnie'), None), byOwner=r['byOwner'], morphShapes=r['morphShapes'], notMet=r['notMet'])
json.dump(card, open(a.out, 'w'), indent=1)
print(json.dumps(dict(merge=r['commit'][:8], whole=r['wholeMb'], budget=r['budgetMb'], donnie=card['donniesSumMb'], pictures=[(m['name'] or 'shapes', m['size'], m['mb']) for m in mine])))
