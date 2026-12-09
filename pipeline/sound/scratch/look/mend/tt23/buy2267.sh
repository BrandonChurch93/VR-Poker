#!/bin/sh
# B2267: rank order, one unit at a time, each call wrapped alone; measure outside the wrapper; a take that missed a
# check is made again once, at once (kit/11-TALK.md line 184); stop at the first thing that is neither a pass nor a miss.
cd /home/user/workspace/VR-Poker || exit 9
H='custom-cred:08b44ea8-85c9-4afc-a770-5985ca606785@api.elevenlabs.io'
D=/tmp/look/mend/tt23/b2267
LOG=$D/buy.log
export VRPOKER_AGENT=sound_owner_ninth
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
# the verdict of the unit's last ledger row: pass, miss, none
verdict() { node -e '
const fs=require("fs");const t=fs.readFileSync("audio/LEDGER.csv","utf8").trim().split("\n");
const k=process.argv[1];const l=t.filter(x=>x.includes(","+k+",voice,")).pop()||"";
const a=l.lastIndexOf("check not passed"),b=l.lastIndexOf("checks passed");
console.log(a<0&&b<0?"none":a>b?"miss":"pass");' "$1"; }
missed() { node -e '
const fs=require("fs");const t=fs.readFileSync("audio/LEDGER.csv","utf8").trim().split("\n");
const k=process.argv[1];const l=t.filter(x=>x.includes(","+k+",voice,")).pop()||"";
const m=/check not passed: ([^;"]*)/.exec(l.slice(Math.max(0,l.lastIndexOf("check not passed"))));
console.log((m?m[1]:"a check").replace(/;/g,",").trim());' "$1"; }
one() { # $1 unit, rest: extra args of the call
  k=$1; shift
  node pipeline/sound/sound.mjs scene --rest "$k" --plan --b2143 "$@" > $D/plan-$k$T.log 2>&1; p=$?
  echo "plan$T exit $p: $(grep -m1 -i 'not bought' $D/plan-$k$T.log | cut -c1-260)" >> $LOG; [ $p -eq 0 ] || return 1
  pplx credentials run "$H" -- node pipeline/sound/sound.mjs scene --rest "$k" --b2143 "$@" > $D/buy-$k$T.log 2>&1; b=$?
  echo "buy$T exit $b" >> $LOG; [ $b -eq 0 ] || return 2
  node pipeline/sound/sound.mjs scene --rest "$k" --measure > $D/meas-$k$T.log 2>&1; m=$?
  echo "measure$T exit $m: $(tail -1 $D/meas-$k$T.log | cut -c1-200)" >> $LOG
  return 0
}
for k in "$@"; do
  echo "== $k $(now) free $(df -m /home/user | tail -1 | awk '{print $4}') MiB" >> $LOG
  T=""; one "$k" || { echo "STOP at $k (first take)" >> $LOG; break; }
  v=$(verdict "$k"); echo "verdict $k take 1: $v" >> $LOG
  if [ "$v" = miss ]; then
    why="failed check, $(missed "$k"). The one take made again inside the lead's cut (B2267 (4)), at once (kit/11-TALK.md, section 7), the unit as sent the first time, no setting"
    T=".2"; one "$k" --second "$why" || { echo "STOP at $k (take again)" >> $LOG; break; }
    v=$(verdict "$k"); echo "verdict $k take again: $v" >> $LOG
    [ "$v" = pass ] || [ "$v" = miss ] || { echo "STOP at $k (take again, no verdict)" >> $LOG; break; }
    [ "$v" = miss ] && echo "NOT MET $k" >> $LOG
  elif [ "$v" != pass ]; then echo "STOP at $k (no verdict)" >> $LOG; break
  fi
done
echo "DONE $(now)" >> $LOG
