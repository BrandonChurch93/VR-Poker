import re
p='src/sound/plan.json'; s=open(p).read()
i=s.index('  {\n   "id": "money.drop",'); j=s.index('  },\n',i)+len('  },\n')
block=s[i:j]; assert block.count('"id"')==1, block
s=s[:i]+s[j:]; open(p,'w').write(s)
import json; json.loads(s)
p='src/sound/loader.ts'; s=open(p).read()
old='  "money.rake",\n'; assert s.count(old)==1
s=s.replace(old, old+'  "money.drop",\n'); open(p,'w').write(s)
