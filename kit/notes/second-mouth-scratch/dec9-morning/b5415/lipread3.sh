#!/bin/bash
# SCRATCH lipread3.sh <commit> <name>: B5415 (2), (3), READS, no build. The tree's own tests/scene.donnie.mouth-inside.test.ts (unit project, ONE row: "film: the reading with no bar of the slits and the dark ends")
# with scratch prints, put back after: (i) the head's pitch, its turn from the eye and its lean in the cell (laugh's peak; from the seat, and from the seat with his head upright);
# (ii) the part of every px round the mouth, one string per column (0 skin, 3 tongue, 4 gum, 5 hollow: the head mesh's own marks; 1 teeth_upper, 2 teeth_lower: draws of their own; 9 another mesh),
# at the laugh's peak and at the spoken frame's mouth (viseme_aa 1, mouthFrownLeft and Right 0.3: /tmp/hd/shapes.spoken.json), both from the seat as the picture stands. Nothing committed; wtJ put back.
C=$1; N=$2; D=/tmp/s100; L=$D/lipread3.$N.log; rm -f $D/lipread3.$N.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/lipread3.$N.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D/lipread3.$N.done; exit 1; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/lipread3.$N.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
[ -n "$3" ] && cp "$3" public/assets/men/donnie-head.film.glb
/usr/local/bin/python3 - <<'PY'
import json
p='/tmp/wtJ/tests/scene.donnie.mouth-inside.test.ts'; s=open(p).read()
sp=json.load(open('/tmp/hd/shapes.spoken.json'))
a="const LIT = new Float32Array(W * H);\n"; assert s.count(a)==1
s=s.replace(a,a+"const RAW = new Uint8Array(W * H).fill(255);\nconst WORLD = new Float32Array(W * H * 3);\nlet HEADMESH: THREE.Mesh | null = null;\nlet OVR: Record<string, number> | null = null;\nconst SPOKEN: Record<string, number> = "+json.dumps(sp)+""";
const dump = (name: string, more: string): void => { let x0 = W, x1 = -1, y0 = H, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = RAW[y * W + x]!; if (q >= 1 && q <= 5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  const ya = Math.max(0, y0 - 30), yb = Math.min(H - 1, y1 + 30), xa = Math.max(0, x0 - 20), xb = Math.min(W - 1, x1 + 20); const cols: string[] = [];
  for (let x = xa; x <= xb; x++) { let c = ""; for (let y = ya; y <= yb; y++) { const q = RAW[y * W + x]!; c += q === 255 ? "." : String(q); } cols.push(c); }
  const loc = (x: number, y: number): number[] => { const i = y * W + x; const p = HEADMESH!.worldToLocal(new THREE.Vector3(WORLD[i * 3]!, WORLD[i * 3 + 1]!, WORLD[i * 3 + 2]!)); return [x, y, Math.round(p.x * 1e5) / 100, Math.round(p.y * 1e5) / 100, Math.round(p.z * 1e5) / 100]; };
  const upper: number[][] = []; const lower: number[][] = [];
  for (let x = x0; x <= x1; x++) { let f = -1, l = -1; for (let y = 0; y < H; y++) { const q = RAW[y * W + x]!; if (q >= 1 && q <= 5) { if (f < 0) f = y; l = y; } } if (f > 0 && RAW[(f - 1) * W + x] === 0) upper.push(loc(x, f - 1)); if (l >= 0 && l < H - 1 && RAW[(l + 1) * W + x] === 0) lower.push(loc(x, l + 1)); }
  const eye = HEADMESH!.worldToLocal(new THREE.Vector3(EYE[0], EYE[1], EYE[2]));
  console.log(`LIPREAD2 ${name} ` + JSON.stringify({ name, more, eyeInHeadMm: [eye.x * 1000, eye.y * 1000, eye.z * 1000].map((q) => Math.round(q * 10) / 10), box: [x0, y0, x1, y1], from: [xa, ya], upper, lower, cols })); };
""")
a="  const part = new Uint8Array(W * H).fill(255);\n"; assert s.count(a)==1
s=s.replace(a,a+"  RAW.fill(255);\n")
a="  const mouth = peak();\n"; assert s.count(a)==2
s=s.replace(a,"  const mouth = OVR ?? peak();\n",1)
a="      const what = underHead ? Math.min(partOf(a), partOf(b), partOf(c)) : 9;\n"; assert s.count(a)==1
b="            LIT[i] = lit;\n"; assert s.count(b)==1
s=s.replace(b,b+"            RAW[i] = what; WORLD[i * 3] = wx; WORLD[i * 3 + 1] = wy; WORLD[i * 3 + 2] = wz; if (mesh.name === \"head\") HEADMESH = mesh;\n")
o="      const { part, paint } = await cell(set, \"seat\");\n"; assert s.count(o)==2, s.count(o)
i=s.index(o)
ins="""      { const say = (c: { headDownDeg: number; turnedFromTheEyeDeg: number; leanDeg: number }): string => `headDownDeg ${c.headDownDeg.toFixed(2)} turnedFromTheEyeDeg ${c.turnedFromTheEyeDeg.toFixed(2)} leanDeg ${c.leanDeg.toFixed(2)}`;
        const u = await cell(set, "seat, his head upright"); dump("peak, seat, head upright", say(u));
        const v = await cell(set, "seat"); dump("peak, seat", say(v));
        OVR = SPOKEN; const w = await cell(set, "seat"); dump("spoken, seat", say(w)); const w2 = await cell(set, "seat, his head upright"); dump("spoken, seat, head upright", say(w2)); OVR = null; }
"""
s=s[:i]+ins+s[i:]
open(p,'w').write(s)
PY
echo "tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $L
timeout 600 npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts -t "film: the reading with no bar of the slits and the dark ends" --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/lipread3.$N.out
echo "vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/lipread3.$N.out) $(T)" >> $L
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(T)" > $D/lipread3.$N.done
