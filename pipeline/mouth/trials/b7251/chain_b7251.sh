#!/usr/bin/env bash
# chain_b7251.sh <ps|check|tip|draw|back> (B7251 (3); WORDS_b7251.md pushed first). One stage a call; its print kept as it came in /dev/shm/mi/b7251/stage_<stage>.out.
# ps:    a look, nothing started. check: by file, no page: bash -n, node --check, and the film head's file read for a part row and a point colour.
# tip, back: chain_b6232.sh's own stages (the scratch clone to the tip 0743e0b4 and back).
# draw:  the ONE start: two pages in turn, never two at once: rough (ended from outside at 150 s), then film (at 750 s); ldraw_b7251.mjs, five stills a page.
#        A page that fails or is ended stops the stage: the second page is not begun. No start under root 1,640 MB, memory 1,600 MB, /dev/shm 1,000 MB, over load 4.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b7251; O=$S/draw; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; T=$W/pipeline/mouth/trials/b7251; D=$T/ldraw_b7251.mjs
export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $TMPDIR $S; sha() { sha256sum "$1" | cut -c1-64; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
pushed() { [ -z "$(git -C $W status --short pipeline/mouth/trials/b7251 pipeline/mouth/trials/b7118 pipeline/mouth/trials/b6232)" ] && [ "$(git -C $W rev-parse HEAD)" = "$(git -C $W ls-remote origin refs/heads/agent/mouth-inside-trials | cut -f1)" ]; }
HR=/dev/shm/mi/b6374/draw/vince_tip.rough.glb; HF=$C/public/assets/men/vince-head.film.glb; TM=/dev/shm/mi/b6374/draw/tipmap.txt
gates() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 1640 ] && [ "$s" -ge 1000 ] && [ "$m" -ge 1600 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED: a guard does not hold"; return 9; }
  [ "$(ps -eo args | grep -v grep | grep -c chrome-headless-shell)" = 0 ] || { echo "STOPPED: a browser of the shell is running; one process"; return 9; }; }
onepage() { tier=$1; h=$2; want=$3; bound=$4; gates "the $tier page" || return 9
  [ "$(sha $h | cut -c1-16)" = "$want" ] || { echo "STOPPED: the $tier head is not $want: $(sha $h | cut -c1-16)"; return 3; }; t0=$(date +%s)
  timeout -k 15 $bound node $D --pagelib $C/tools/lib/page.mjs --tier $tier --preset night.first --line C6.21 --head $h --tipmap $TM --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --out $O 2>&1 | grep -v '^$' | tee $O/log_$tier.txt; e=${PIPESTATUS[0]}
  echo $e > $O/exit_$tier; echo "the $tier page: exit $e (124: ended from outside at the bound of $bound s; 8: ended from outside, the print written; 7: the drawer's own stop or a failure), $(( $(date +%s) - t0 )) s"
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the $tier page: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory $(free -m | awk '/^Mem:/{print $7}') MB; processes of the shell left: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)"; return $e; }
stage() {
case "${1:-}" in
ps) echo "$(TZ=America/Boise date '+%-I:%M:%S %p') a look: load $(cat /proc/loadavg); memory $(free -m | awk '/^Mem:/{print $7}') MB; root $(df -m / | awk 'NR==2{print $4}') MB; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
  ps -eo pid,etimes,pcpu,rss,args --sort=-rss | cut -c1-150 | head -8; echo "processes of the shell: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)";;
check) pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }
  bash -n "$T/chain_b7251.sh"; e0=$?; echo "bash -n of this chain as pushed (sha256 $(sha $T/chain_b7251.sh | cut -c1-16)): exit $e0"
  node --check $D; e=$?; echo "node --check of the drawer as pushed (sha256 $(sha $D | cut -c1-16), $(wc -l < $D) lines): exit $e"
  for t in rough film; do git -C $C cat-file blob $TIP:public/assets/men/vince-head.$t.glb | python3 -c "
import sys, json, struct, hashlib
b = sys.stdin.buffer.read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); out = []
for m in j.get('meshes', []):
    for p in m.get('primitives', []):
        a = p.get('attributes', {}); out.append((m.get('name'), sorted(a), len(p.get('targets', [])), j['accessors'][a['POSITION']]['count']))
print('the tip\'s $t head: %d B, sha256 %s; meshes: %s' % (len(b), hashlib.sha256(b).hexdigest()[:16], out))
big = max(out, key=lambda o: o[2]); ok = any(k.upper() in ('_PART', 'PART') for k in big[1]) and 'COLOR_0' in big[1]
print('   the mesh with the most shapes (%s, %d shapes, %d points) holds a part row and COLOR_0: %s' % (big[0], big[2], big[3], ok)); sys.exit(0 if ok else 5)"; e=$(( e + $? )); done
  exit $(( e0 + e ));;
tip|back) bash $W/pipeline/mouth/trials/b6232/chain_b6232.sh $1; exit $?;;
draw) cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O ] && { echo "STOPPED: the start has been made already; ONE"; exit 6; }
  [ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
  [ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }; for f in $HR $HF $TM; do [ -s $f ] || { echo "STOPPED: no $f"; exit 3; }; done
  pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }; echo "the drawer sha256 $(sha $D | cut -c1-16); the browser $($VRPOKER_BROWSER --version 2>&1 | head -1)"
  mkdir -p $O; onepage rough $HR cf2fda54cd2315dc 150; e=$?; [ $e = 0 ] || { echo "STOPPED after the rough page (exit $e): the film page is not begun"; exit $e; }
  onepage film $HF $(git cat-file blob $TIP:public/assets/men/vince-head.film.glb | sha256sum | cut -c1-16) 750; e=$?
  echo "files: $(ls $O | wc -l), png $(ls $O | grep -c '\.png$'), $(du -sm $O | cut -f1) MB"; sha256sum $O/*.png | cut -c1-16,65- ; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; the root tree after: status [$(git -C $W status --short | tr '\n' ' ')]"; exit $e;;
*) echo "no such stage"; exit 1;;
esac
}
case "${1:-}" in ps|check|tip|draw|back) stage "$1" 2>&1 | tee $S/stage_$1.out; exit ${PIPESTATUS[0]};; *) echo "no such stage"; exit 1;; esac
