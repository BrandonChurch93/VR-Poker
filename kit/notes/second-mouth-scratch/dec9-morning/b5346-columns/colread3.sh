#!/bin/bash
# SCRATCH colread3.sh <commit> <name>: B5346 (4), a reading, no trial. The tree's own row file with scratch prints: per column x 368..381 of the upper row, the medians of
# the face's normal and of the points' normal in the eye's axes (right, up, toward the eye), the place in the room, each lamp's term on the points' normal, and how many faces. Nothing committed; wtJ put back.
C=$1; N=$2; D=/tmp/s98; L=$D/colread3.$N.log; rm -f $D/colread3.$N.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/colread3.$N.done; exit 1; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/colread3.$N.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
/usr/local/bin/python3 - <<'PY'
p='/tmp/wtJ/tests/scene.donnie.mouth-inside.test.ts'; s=open(p).read()
a="const LIT = new Float32Array(W * H);\n"; assert s.count(a)==1
s=s.replace(a,a+"const SCR = new Float32Array(W * H * 13);\n")
b="            LIT[i] = lit;\n"; assert s.count(b)==1
s=s.replace(b,b+"""            { const o = i * 13; SCR[o] = nx * ce[0]! + ny * ce[1]! + nz * ce[2]!; SCR[o + 1] = nx * ce[4]! + ny * ce[5]! + nz * ce[6]!; SCR[o + 2] = nx * ce[8]! + ny * ce[9]! + nz * ce[10]!;
              SCR[o + 3] = (gx * ce[0]! + gy * ce[1]! + gz * ce[2]!) / gl; SCR[o + 4] = (gx * ce[4]! + gy * ce[5]! + gz * ce[6]!) / gl; SCR[o + 5] = (gx * ce[8]! + gy * ce[9]! + gz * ce[10]!) / gl;
              SCR[o + 6] = wx; SCR[o + 7] = wy; SCR[o + 8] = wz; let q = 9; for (const [lx, ly, lz, strength] of LAMPS) { const dx = lx - wx, dy = ly - wy, dz = lz - wz; const d = Math.hypot(dx, dy, dz) || 1; SCR[o + q++] = (strength * Math.max(0, (gx * dx + gy * dy + gz * dz) / (gl * d))) / (d * d); }
              SCR[o + 12] = Math.round((nx * 7 + ny * 13 + nz * 17) * 1000); }
""")
o="      const dark = under(SLIT_LIT);\n"; assert s.count(o)==1
s=s.replace(o,o+"""      { const f = (v: number) => (v >= 0 ? "+" : "") + v.toFixed(2);
        console.log(`COLREAD3 ${set} row ${row.toFixed(4)} ` + JSON.stringify(at.map((x, k) => [x, +(lit[k]! / row).toFixed(3)])));
        console.log(`COLREAD2 ${set}: the row's columns x${at[0]}..x${at[at.length - 1]} (${at.length}); ` + at.filter((x) => x >= 368 && x <= 381).map((x) => { const k = at.indexOf(x); const c: number[][] = Array.from({ length: 12 }, () => []); const faces = new Set<number>(); let n = 0;
          for (let y = 0; y < H; y++) if (part[y * W + x] === 1) { n++; for (let j = 0; j < 12; j++) c[j]!.push(SCR[(y * W + x) * 13 + j]!); faces.add(SCR[(y * W + x) * 13 + 12]!); }
          return `x${x} n${n} share ${(lit[k]! / row).toFixed(2)} faces ${faces.size} faceNormal(right up eye) ${c.slice(0, 3).map((v) => f(med(v))).join(" ")} pointsNormal ${c.slice(3, 6).map((v) => f(med(v))).join(" ")} place ${c.slice(6, 9).map((v) => med(v).toFixed(3)).join(" ")} lamps(top fill table) ${c.slice(9, 12).map((v) => med(v).toFixed(2)).join(" ")}`; }).join(" | ")); }
""")
open(p,'w').write(s)
PY
echo "tree $(git rev-parse HEAD) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $L
timeout 600 npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts -t "rough" --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/colread3.$N.out
echo "vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/colread3.$N.out) $(T)" >> $L
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(T)" > $D/colread3.$N.done
