# lays the trial block into the scratch tree's loader (never pushed); `git -C /tmp/vh/join checkout -- src/faces/head.ts` takes it out again
import sys, json
p = '/tmp/vh/join/src/faces/head.ts'; s = open(p).read(); blk = open('/tmp/vh/cl/facings/block.ts').read()
assert 'refaceTrial' not in s
a = 'import type { Face, HeadNumbers } from "./types";\n'; assert a in s; s = s.replace(a, a + 'import REFACE_STEP from "./reface_step.json";\n')
a = '/** Makes a Head of a loaded file\'s scene.'; assert a in s; s = s.replace(a, blk + a)
a = '  const headNode = root.getObjectByName(PARTS.head);\n'; assert a in s; s = s.replace(a, '  for (const skin of skins) makeReface(skin.mesh, skin.at, set);\n' + a)
a = '    for (const name in at) values[at[name]!] = face.shapes[name] ?? 0;\n'; assert a in s; s = s.replace(a, a + '    layReface(mesh, face.shapes["jawOpen"] ?? 0);\n')
open(p, 'w').write(s)
