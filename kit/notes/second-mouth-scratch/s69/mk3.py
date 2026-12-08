# SCRATCH mk3.py name tier '<json merged into upperRow.rootsByTier.<tier>.across>' ['<json merged into the fit's top level, per-tier blocks merged by key>']: a trial fit from the clone's fit
import json,sys
n,t=sys.argv[1:3]; f=json.load(open('/home/user/workspace/vr-poker/pipeline/mouth/fit/donnie.json'))
f['upperRow']['rootsByTier'][t]['across'].update(json.loads(sys.argv[3]))
if len(sys.argv)>4:
    for k,v in json.loads(sys.argv[4]).items(): f[k]=v
json.dump(f,open('/tmp/don/t18/%s.fit.json'%n,'w'),indent=1)
