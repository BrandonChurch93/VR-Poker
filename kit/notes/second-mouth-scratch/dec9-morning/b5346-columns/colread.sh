#!/bin/bash
# SCRATCH colread.sh <commit> <name>: B5346 (4), a reading, no trial. The tree's own tests/scene.donnie.mouth-inside.test.ts with ONE print added as scratch after the row's own count
# (per column of the upper row lit under 0.5 of the row's median: its px, mean paint, mean LIT, their share of the row's medians, how far the points' normals and the faces lie across). Nothing committed; wtJ put back.
C=$1; N=$2; D=/tmp/s98; L=$D/colread.$N.log; rm -f $D/colread.$N.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/colread.$N.done; exit 1; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/colread.$N.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
/usr/local/bin/python3 - <<'PY'
p='/tmp/wtJ/tests/scene.donnie.mouth-inside.test.ts'; s=open(p).read(); o="      const dark = under(SLIT_LIT);\n"; assert s.count(o)==1
add=o+"""      { const cols = at.map((x, k) => { let n = 0, p = 0, l = 0; const pa: number[] = [], fa: number[] = []; for (let y = 0; y < H; y++) if (part[y * W + x] === 1) { n++; p += paint[y * W + x]!; l += LIT[y * W + x]!; pa.push(POINTS_ACROSS[y * W + x]!); fa.push(ACROSS[y * W + x]!); } return { x, k, n, p: p / n, l: l / n, pa: med(pa), fa: med(fa) }; });
        const ins = cols.filter((c) => inside(c.k)); const mp = med(ins.map((c) => c.p)), ml = med(ins.map((c) => c.l));
        console.log(`COLREAD ${set}: the row's median ${row.toFixed(4)}; the columns' median paint ${mp.toFixed(3)}, median LIT ${ml.toFixed(3)}; columns under 0.5 of the row's median: ` + ins.filter((c) => lit[c.k]! < 0.5 * row).map((c) => `x${c.x} n${c.n} share ${(lit[c.k]! / row).toFixed(2)} paint ${(c.p / mp).toFixed(2)} LIT ${(c.l / ml).toFixed(2)} pointsAcross ${c.pa.toFixed(2)} facesAcross ${c.fa.toFixed(2)}`).join(" | ")); }
"""
open(p,'w').write(s.replace(o,add))
PY
echo "tree $(git rev-parse HEAD) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $L
timeout 600 npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts -t "rough" --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/colread.$N.out
echo "vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/colread.$N.out) $(T)" >> $L
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(T)" > $D/colread.$N.done
