import json,glob,sys
def walk(d,p=''):
    if isinstance(d,dict):
        if 'theHeadsOwnPx' in d:
            dk=d.get('ofTheHeadsOwnPxThoseAtOrUnderSeamLumOver',{})
            print('  ',p.split('/')[-1], 'cols',d['columnsWithTheUpperRow'],'hold',d['columnsThatHoldPxOfTheHeadsOwn'],'px',d['theHeadsOwnPx'],'| dark px',dk.get('px'),'in',dk.get('columnsThatHoldOne'),dk.get('pxByPart'))
        else:
            for k,v in d.items(): walk(v,p+'/'+k)
for n in sys.argv[1:]:
    for f in sorted(glob.glob('/tmp/vh/rr/out/far_band_row.*.%s.on2ac85fdf.laugh.record.json'%n)): print('==',n); walk(json.load(open(f)))
    for f in sorted(glob.glob('/tmp/vh/rr/out/opening_row.*.%s.on2ac85fdf.record.json'%n)):
        t=json.load(open(f))['tiers']; print('   opening', {k:(v['widthPx'],v['greatestHeightPx'],v['greatestHeightAsAShareOfTheWidth'],v['heightAtTheMiddleAsAShareOfTheWidth']) for k,v in t.items()})
    for f in sorted(glob.glob('/tmp/vh/rr/out/upper_lip_row.*.%s.on2ac85fdf.record.json'%n)):
        for x in json.load(open(f)).get('notMet',[]): print('   ',x[:150])
