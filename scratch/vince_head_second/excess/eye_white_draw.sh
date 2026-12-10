#!/bin/bash
# eye_white_draw.sh: the ONE draw of eye_white_draw.bars.txt (lead's B5928 (2)). Builds a copy of the game tree in shared memory, changes
# ONE line of the copy's src/world/lights.ts (the rough triple set to film's), draws the rough tier by the held draw's own line, then
# says the game tree and the head files are as they were. The copy is deleted by the caller after the read (eye_white_draw.py), not here.
# The copy: real copies of src, tools, config, script, scripts, parts, sound, node_modules and the root's files; audio/FORMAT.json and
# pipeline/blender/sal/sal.json alone of their folders; public is a link to the game tree's public (read, never written); references/approved holds COPIES of the 14 pictures the config names.
# Refuses to run beside another run. Empties its scratch first; prints memory and disk.
G=/tmp/vh/game; C=/dev/shm/vh/gamecopy; OUT=/tmp/vh/eyew/draw_copy; HEADF=/home/user/workspace/VR-Poker/public/assets/men/vince-head.rough.glb
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$C" 2>/dev/null; mkdir -p /tmp/vh/w "$OUT" "$C"; rm -f "$OUT"/*
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
echo "game tree before: HEAD $(git -C $G rev-parse HEAD); status [$(git -C $G status --short | tr '\n' ';')]; lights.ts blob $(git -C $G hash-object $G/src/world/lights.ts); head file blob $(git -C /home/user/workspace/VR-Poker hash-object $HEADF)"
cd $G || exit 2
cp -a src tools config script scripts parts sound node_modules index.html vite.config.ts package.json package-lock.json tsconfig.json "$C"/ || exit 2
mkdir -p "$C/audio" "$C/pipeline/blender/sal" "$C/pipeline/mouth" "$C/out"; cp -a audio/FORMAT.json "$C/audio/"; cp -a pipeline/blender/sal/sal.json "$C/pipeline/blender/sal/"; ln -s $G/public "$C/public"
# the 14 pictures config/showcase.json names: COPIES in shared memory (the build asks only whether they stand on disk); deleted with the copy
python3 -B - <<'PY' || exit 3
import json, os, shutil
G, C = '/tmp/vh/game', '/dev/shm/vh/gamecopy'; os.makedirs(C + '/references/approved')
for k, v in json.load(open(G + '/config/showcase.json'))['keys'].items():
    assert v['file'].startswith('references/approved/'); shutil.copyfile(G + '/' + v['file'], C + '/' + v['file'])
print('copies of approved pictures in the copy:', len(os.listdir(C + '/references/approved')))
PY
python3 -B - <<'PY' || exit 2
p = '/dev/shm/vh/gamecopy/src/world/lights.ts'; s = open(p).read()
old = 'export const VINCE_EYE_SCLERA_FILL_ROUGH: readonly [number, number, number] = [0.331, 0.29, 0.32];'
new = 'export const VINCE_EYE_SCLERA_FILL_ROUGH: readonly [number, number, number] = [0.28, 0.29, 0.30];'
assert s.count(old) == 1; open(p, 'w').write(s.replace(old, new))
s = open('/tmp/vh/foldswap/proofb29f.mjs').read(); a, b = 'for (const i of [1689, 1767, 1776, 1870])', 'for (const i of [1698, 1776, 1689, 1767])'
assert s.count(a) == 1; open('/dev/shm/vh/gamecopy/pipeline/mouth/proofb29n.mjs', 'w').write(s.replace(a, b))
PY
echo "the copy against the game tree, src and config (diff -rq):"; diff -rq $G/src "$C/src"; diff -rq $G/config "$C/config"; diff $G/src/world/lights.ts "$C/src/world/lights.ts"
echo "the copy: $(du -sm "$C" | cut -f1) MB; shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
t0=$(date +%s); cd "$C"
node pipeline/mouth/proofb29n.mjs --man Vince --tiers rough --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces rest,laugh,speak --line C6.21 --speak C6.07 --speakTick 14 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > /tmp/vh/w/draw.log 2>&1; ec=$?
echo "exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN /tmp/vh/w/draw.log | grep . | tail -10 | cut -c1-200
ls -l "$OUT" | awk 'NR>1{print $5,$9}'
echo "game tree after: HEAD $(git -C $G rev-parse HEAD); status [$(git -C $G status --short | tr '\n' ';')]; lights.ts blob $(git -C $G hash-object $G/src/world/lights.ts); head file blob $(git -C /home/user/workspace/VR-Poker hash-object $HEADF); clone status [$(git -C /home/user/workspace/VR-Poker status --short | tr '\n' ';')]"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
