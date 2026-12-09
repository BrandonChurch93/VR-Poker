#!/usr/bin/env bash
# try_pair.sh ax az hx hz : lays the ashtray and the house card in layout.ts, makes the lists, reads the rows
cd /tmp/wt
python3 - "$@" <<'PY'
import re,sys
ax,az,hx,hz=sys.argv[1:5]
p='/tmp/wt/src/scenes/table/layout.ts'
s=open(p).read()
s,n=re.subn(r'(id: "ashtray".*?at: )\[[^\]]*\]',lambda m:m.group(1)+f'[{ax}, {az}]',s,count=1); assert n==1
s,n=re.subn(r'(parts: \[\{ kind: "ashtray", at: )\[[^\]]*\]',lambda m:m.group(1)+f'[{ax}, {az}]',s,count=1); assert n==1
s,n=re.subn(r'(id: "house_card".*?at: )\[[^\]]*\]',lambda m:m.group(1)+f'[{hx}, {hz}]',s,count=1); assert n==1
s,n=re.subn(r'(parts: \[\{ kind: "house_card", at: )\[[^\]]*\]',lambda m:m.group(1)+f'[{hx}, {hz}]',s,count=1); assert n==1
open(p,'w').write(s)
PY
npx tsx pipeline/table/make_serve_places.ts 2>&1 | tail -1 | sed 's/.*json: //' | cut -c1-260
npx vitest run --project unit tests/table.serve.promises.test.ts tests/room.views.test.ts tests/table.cardstop.test.ts tests/table.rankingput.test.ts tests/table.letgo.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | rg "^\s+Tests|^\s+×|AssertionError" | cut -c1-200
