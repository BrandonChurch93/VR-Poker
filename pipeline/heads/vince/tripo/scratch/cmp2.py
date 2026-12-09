import json,glob,sys,os
a,b=sys.argv[1],sys.argv[2]   # e.g. 2142e9cc.s  c9584faf.gf
for row in ('far_band_row','upper_lip_row','opening_row','lip_fold_row','flat_patch_row','lip_edge_row','lip_teeth_row','lip_band_row'):
    for tag in (a,b):
        fs=sorted(glob.glob('/tmp/vh/rr/out/%s.%s.on2ac85fdf*.record.json'%(row,tag)))+sorted(glob.glob('/home/user/workspace/VR-Poker/pipeline/look/bench/vince_head_tripo/%s.%s.on2ac85fdf*.record.json'%(row,tag)))
        if not fs: print('--',row,tag,'none'); continue
        r=json.load(open(fs[0])); print('==',row,tag, r.get('changes'), (r.get('commit') or '')[:8])
        for x in (r.get('notMet') or []): print('   NM',x[:260])
        if row=='opening_row': print('   ',{k:(v['widthPx'],v['greatestHeightPx'],v['greatestHeightAsAShareOfTheWidth'],v['heightAtTheMiddleAsAShareOfTheWidth']) for k,v in r['tiers'].items()})
        if not (r.get('notMet')): print('   notMet: none', [k for k in r.keys()][:12])
