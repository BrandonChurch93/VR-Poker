import json, sys
for L in sys.argv[1:]:
    try: d = json.load(open('/tmp/vh/rr/out/band_stills.b7aa349f.%s.record.json' % L))
    except Exception as e: print(L, 'no record', e); continue
    print(L, d['commit'][:8], d['changes'], 'film', d['pair']['film']['blob'][:8], 'rough', d['pair']['rough']['blob'][:8])
    for nm, s in d['stills'].items():
        for t in ('film', 'rough'):
            r = s.get(t)
            if not isinstance(r, dict): print('  ', nm, t, r); continue
            w = r.get('withinUpMostPxOfTheUpperRow', {})
            print('   %-14s %-5s cols %3d of %3d  tall %5.2f (most %2d)  own px %4d  teeth %5.2f  by part %s | behind-lips px in the box %s, of them dark %s' % (nm, t, r['columnsThatHoldPxOfTheHeadsOwn'], r['columnsRead'], r['tallMeanPx'], r['tallGreatestPx'], r['theHeadsOwnPx'], r['theTeethsOwnHeightInThoseColumnsMeanPx'], {k[:22]: v for k, v in r['pxByPart'].items()}, w.get('pxByPart', {}).get('theHeadsSkinBehindTheLips'), w.get('theHeadsSkinBehindTheLipsPxAtOrUnderSeamLumOver')))
