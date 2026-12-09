import json, re
R='/home/user/workspace/VR-Poker/'; r=R+'pipeline/heads/vince/tripo/fit_head.py'; a=open(r).read()
fn=open('/tmp/vh/brow/fn.py').read()
i=a.index('def lip_fold('); a=a[:i]+fn.lstrip('\n')+a[i:]
old='''    hid = (part[src_of] == 5) | ((part[src_of] == 0) & (st[src_of] == 2)); nms = list(Hd["names"]); fold = None; laid_ = None
'''
new='''    brow = None
    if K.get("laughBrow"):                                             # the laugh's own brow shape, one more name after the old head's
        ixb, db, brow = laugh_brow(pos, tris, showing, tg2, list(Hd["names"]), K["laughBrow"]); tg2.append((ixb, db))
        Hd["names"] = list(Hd["names"]) + [K["laughBrow"]["name"]]; assert len(tg2) == len(Hd["names"]) == len(set(Hd["names"]))
        lap(f"{name} the laugh's brow: " + json.dumps(brow))
    hid = (part[src_of] == 5) | ((part[src_of] == 0) & (st[src_of] == 2)); nms = list(Hd["names"]); fold = None; laid_ = None
'''
assert old in a; a=a.replace(old,new)
old='''    if fold:
        rec["lipFold"] = fold
'''
new='''    if brow:
        rec["laughBrow"] = brow
    if fold:
        rec["lipFold"] = fold
'''
assert old in a; a=a.replace(old,new)
old='''    if left_out:
        hm["extras"] = dict(hm["extras"]); hm["extras"]["targetNames"] = [nm_ for nm_ in Hd["names"] if nm_ not in left_out]
        assert len(hm["extras"]["targetNames"]) == len(targets)
'''
new='''    hm["extras"] = dict(hm["extras"]); hm["extras"]["targetNames"] = [nm_ for nm_ in Hd["names"] if nm_ not in left_out]
    assert len(hm["extras"]["targetNames"]) == len(targets)
'''
assert old in a; a=a.replace(old,new)
open(r,'w').write(a)
# tripo.json
r=R+'pipeline/heads/vince/tripo/tripo.json'; s=open(r).read()
pose=json.load(open('/tmp/vh/teeth2/faces_dump.json'))['laughPeak']['shapes']
C={"note": "a shape of the laugh's own, the 69th name, which lets the cocked left brow down (fit_head.py laugh_brow; lead's B1392 (5), B1394 (1)). The showing skin of his left brow slides down by dropM: F2's change of the left brow from rest to the laugh, 0.0735 of the eyes' distance (the faces' owner's reading, give or take 0.02), on this head 100.65 mm between the eyeballs' nodes. The tables by x were read off the film head as laid: lidTopYM the top of the points eyeBlinkLeft moves by over 1 mm, browLowYM and browTopYM the brow's own points' lowest and highest less and plus 2 mm (the inner end set to take in the 15 points the faces' owner's reader reads). pose is the laugh's peak whole (the faces' owner's mix as of the merge 8178149763bbb3e8d69c456c1b2534fc1375fbd2, read by laugh_faces.ts), in which the turned triangles are counted without and with the shape.",
   "name": "vince_laughBrow", "dropM": 0.0074, "underTheTearRuleByM": 0.0001, "gridM": 0.0005, "smoothM": 0.006, "followMost": 0.35, "lidOverM": 0.001,
   "acrossM": [-0.007, 0.005], "outerM": [0.080, 0.102], "backM": [-0.030, -0.010], "foreheadFadeToYM": 0.095,
   "xM": [-0.008, 0.014, 0.020, 0.028, 0.036, 0.044, 0.052, 0.060, 0.068, 0.076, 0.084, 0.092, 0.110],
   "lidTopYM": [0.012, 0.014, 0.020, 0.025, 0.0275, 0.029, 0.0285, 0.0265, 0.025, 0.024, 0.020, 0.016, 0.016],
   "browLowYM": [0.031, 0.031, 0.036, 0.0385, 0.038, 0.0395, 0.045, 0.0455, 0.0455, 0.042, 0.034, 0.0285, 0.0285],
   "browTopYM": [0.049, 0.049, 0.0525, 0.0545, 0.058, 0.059, 0.063, 0.064, 0.065, 0.063, 0.057, 0.045, 0.045],
   "pose": pose}
flat=lambda d: '{' + ', '.join('%s: %s' % (json.dumps(k), json.dumps(v)) for k,v in d.items()) + '}'
body='{\n' + ',\n'.join('   %s: %s' % (json.dumps(k), flat(v) if isinstance(v, dict) else json.dumps(v, ensure_ascii=False)) for k,v in C.items()) + '\n  }'
i=s.index('  "lipFold": {'); s2=s[:i]+'  "laughBrow": '+body+',\n'+s[i:]
d0=json.loads(s); d1=json.loads(s2); assert d1['fit']['laughBrow']==C; d1['fit'].pop('laughBrow'); assert d0==d1
open(r,'w').write(s2)
# the head's own test: 68 names and, where the head has it, the laugh's own
r=R+'tests/faces.head.vince.test.ts'; t=open(r).read()
old='''      for (const m of casting) expect(Object.keys(m.morphTargetDictionary ?? {}).length, nodeOf(m)).toBe(68);
'''
new='''      // the lead's B1394 (1): the count may go to 69 for Vince, by the one name vince_laughBrow and no other
      for (const m of casting) expect(Object.keys(m.morphTargetDictionary ?? {}).filter((n) => n !== "vince_laughBrow").length, nodeOf(m)).toBe(68);
'''
assert old in t; t=t.replace(old,new)
t=t.replace('and every head mesh carries the 68 shapes"','and every head mesh carries the 68 shapes (and may carry vince_laughBrow)"')
open(r,'w').write(t)
print('applied')
