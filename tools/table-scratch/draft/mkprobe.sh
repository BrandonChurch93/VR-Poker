#!/usr/bin/env bash
# The fansteps test as a probe: seed and tier from the env (S, T). Untracked copy, removed after.
cd /home/user/workspace/VR-Poker
python3 - <<'PY'
s=open('tests/table.fansteps.test.ts').read()
s=s.replace('const SEED = 2;','const SEED = Number(process.env.S ?? 2);\nconst TIER = (process.env.T ?? "rough") as "rough" | "film";')
s=s.replace('`${man}-body.rough.glb`','`${man}-body.${TIER}.glb`')
s=s.replace('tier: "rough"','tier: TIER').replace('joinSalFromDisk("rough")','joinSalFromDisk(TIER)')
open('tests/zz.probe.fansteps.test.ts','w').write(s)
PY
