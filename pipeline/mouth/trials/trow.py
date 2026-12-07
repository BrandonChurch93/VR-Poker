import sys, json, subprocess, os
# trow.py <stills dir> <tier> <view> <face> [box]: the tongue's share of the opening (px of the piece's parts) and its lum, by the part mask
d, t, v, f = sys.argv[1:5]; box = sys.argv[5:6]
p = f'{d}/sal_{t}_{v}_{f}plain.png'; m = f'{d}/sal_{t}_{v}_{f}mask.png'
if not (os.path.exists(p) and os.path.exists(m)): print(t, v, f, 'no still'); sys.exit()
o = json.loads(subprocess.run(['python3', '/tmp/mi/builtmouth.py', p, m] + box, capture_output=True, text=True).stdout)
o = {k: x for k, x in o.items() if 'behind' not in k}
tot = sum(x['px'] for x in o.values()); tg = o['tongue, _PART 3']
print(f"{t} {v} {f}: opening {tot} px; tongue {tg['px']} px = {100 * tg['px'] / max(tot, 1):.1f} %, lum mean {tg.get('lumMean')} p50 {tg.get('lumP50')}; upper {o['upper teeth, _PART 1']['px']}, lower {o['lower teeth, _PART 2']['px']}, gums {o['gums, _PART 4']['px']}, hollow {o['the hollow, _PART 5']['px']} lum p50 {o['the hollow, _PART 5'].get('lumP50')}")
