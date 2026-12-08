import json, sys
base = json.load(open('/home/user/workspace/vr-poker/pipeline/mouth/fit/donnie.json'))
def corners(mm): return [{"turnFrom": 0.4375, "turnTo": 0.5625, "mm": mm}, {"turnFrom": 0.9375, "turnTo": 1.0, "mm": mm}, {"turnFrom": 0.0, "turnTo": 0.0625, "mm": mm}]
for name, f, r in (('k2', 2.0, 3.0), ('k4', 4.0, 5.0), ('k6', 6.0, 2.0)):
    J = json.loads(json.dumps(base)); J['edgeBack'] = {'film': base['edgeBack']['film'] + corners(f), 'rough': corners(r)}
    json.dump(J, open(f'/tmp/k/{name}.fit.json', 'w'), indent=1)
