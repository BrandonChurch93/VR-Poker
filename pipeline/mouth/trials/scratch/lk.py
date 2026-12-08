import json,sys
r=json.load(sys.stdin)
for k,v in r.items(): print(k, v['openingPixels'], 'see', v['seeThrough'], v['shows'], v['middle'], v.get('upperRow'))
