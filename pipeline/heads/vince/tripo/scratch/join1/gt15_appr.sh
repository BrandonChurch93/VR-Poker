#!/bin/bash
# gt15_appr.sh begin | end | one "<name>" -- the helper that takes the place of texel11_appr.sh (the lead's B7426 (1), way (ii)); its
# note and the words of its one granted run are in gt15_words.txt (a53996d3), pushed before this file existed. No python.
# Each approved picture is taken as the BLOB of the clone's own commit (git cat-file blob <commit>:references/approved/<name>) and
# written under /dev/shm. No file inside references/approved of the clone or of any checkout is opened; nothing under /tmp/vh/game is
# read. The manifest's line comes from git's object too. At each making the copy's bytes and sha256 are printed beside the manifest's
# line; if they differ, or the manifest has no line for the name, it STOPS and deletes what it made.
#   begin: every name of the export's config/showcase.json, and ONE link /tmp/vh/tip/references/approved to the copies.
#   end:   the link and the copies deleted, and the count of what is left.
#   one:   one picture copied, printed, deleted; no link, nothing written under /tmp.
C=/home/user/workspace/VR-Poker; T=/tmp/vh/tip; A=/dev/shm/vh_appr_g15; D="$A/references/approved"; t0=$(date +%s.%N)
R=$(git -C $C rev-parse HEAD) || { echo "STOP: the clone names no commit"; exit 5; }
fr=$(df -m / | awk 'NR==2{print $4}'); fm=$(free -m | awk '/Mem/{print $7}')
echo "gt15_appr.sh $1 | root free $fr MB, memory $fm MB (no run under 1,640 MB), /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | the clone's commit $R"
{ [ "$fr" -lt 1640 ] || [ "$fm" -lt 1640 ]; } && { echo "STOP: root or memory under 1,640 MB"; exit 96; }
take() {                                                  # $1: the picture's name. 0: copied and the same as the manifest's line
  local n="$1" want got
  want=$(git -C $C show "$R:references/approved/MANIFEST.sha256" | grep -F -- "  $n" | head -1 | cut -d' ' -f1)
  [ -z "$want" ] && { echo "   STOP: the manifest at that commit has no line for: $n"; return 7; }
  git -C $C cat-file blob "$R:references/approved/$n" > "$D/$n" || { echo "   STOP: no blob at that commit for: $n"; return 8; }
  got=$(sha256sum "$D/$n" | cut -d' ' -f1)
  echo "   $n | blob $(git -C $C rev-parse "$R:references/approved/$n") | $(stat -c %s "$D/$n") B | the copy's sha256 $got | the manifest's line $want | $([ "$got" = "$want" ] && echo THE SAME || echo DIFFERENT)"
  [ "$got" = "$want" ] || return 9
}
left() { echo "files left under $A: $(find "$A" -type f 2>/dev/null | wc -l) | the folder there: $([ -e "$A" ] && echo YES || echo NO) | files named *R4 F2* anywhere under /dev/shm: $(find /dev/shm -name '*R4 F2*' 2>/dev/null | wc -l)"; }
ended() { echo "ended in $(echo "$(date +%s.%N) - $t0" | bc) s"; }
case "$1" in
begin) { [ -e $T/references/approved ] || [ -L $T/references/approved ]; } && { echo "STOP: $T/references/approved is there already"; exit 6; }
  [ -e "$A" ] && { echo "STOP: $A is there already"; exit 6; }
  mkdir -p "$D"; n=0; mapfile -t L < <(grep -o 'references/approved/[^"]*' $T/config/showcase.json | sort -u | sed 's|^references/approved/||')
  for f in "${L[@]}"; do take "$f" || { rc=$?; rm -rf "$A"; echo "STOPPED at that name: the copies deleted, no link made | $(left)"; ended; exit $rc; }; n=$((n + 1)); done
  ln -s "$D" $T/references/approved
  echo "copies under $A (deleted at end): $(ls "$D" | wc -l) for ${#L[@]} names of the export's config ($n copied, each the same as its line of the manifest); the link $T/references/approved -> $(readlink $T/references/approved)"; ended ;;
end) rm -f $T/references/approved; rm -rf "$A"
  echo "the link there: $({ [ -e $T/references/approved ] || [ -L $T/references/approved ]; } && echo YES || echo NO) | $(left)"; ended ;;
one) [ -z "$2" ] && { echo "one \"<name>\""; exit 2; }
  [ -e "$A" ] && { echo "STOP: $A is there already"; exit 6; }
  mkdir -p "$D"; take "$2"; rc=$?; rm -rf "$A"
  echo "the copy deleted | $(left) | git status of the clone: $(git -C $C status --short | wc -l) lines"; ended; exit $rc ;;
*) echo "begin, end or one \"<name>\""; exit 2 ;;
esac
