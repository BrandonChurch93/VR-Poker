#!/bin/sh
# next21 chain: per-lay reads on my machine; an insert file /tmp/n20_insert is read at each seam; ends when /tmp/n22_stop exists.
cd /home/user/workspace/VR-Poker || exit 9
L=/tmp/n20_chain.log
stamp() { echo "$(TZ=America/Boise date +%H:%M:%S) $1" >> $L; }
LAST=""
hook() { [ -n "$INHOOK" ] && return; if [ -f /tmp/n20_insert ]; then f=/tmp/n20_insert.run.$(date +%s); mv /tmp/n20_insert $f; INHOOK=1; stamp "insert begin ($f)"; . $f; stamp "insert end"; INHOOK=""; fi; }
prio() { [ -n "$INPRIO" ] && return; if [ -f /tmp/n20_prio ]; then pf=/tmp/n20_prio.run.$(date +%s); mv /tmp/n20_prio $pf; INPRIO=1; stamp "prio begin ($pf)"; . $pf; stamp "prio end"; INPRIO=""; fi; }
step() { hook; prio; sha=$1; n=$2; p=$3; shift 3
  if [ "$sha" != "$LAST" ]; then
    if [ -n "$(git status --short)" ]; then stamp "DIRTY before $n: $(git status --short | tr '\n' ';' | cut -c1-200)"; git checkout -q -- . ; fi
    git checkout -q --detach $sha || { stamp "STOP checkout $sha"; exit 1; }
    LAST=$sha
    npx tsc --noEmit > /tmp/n20_B_tsc_$sha.log 2>&1; stamp "tsc on $sha exit $? (free $(df -m / | tail -1 | awk '{print $4}') MB)"
  fi
  [ "$p" = none ] && return
  npx vitest run --project $p "$@" --reporter=default --reporter=json --outputFile=/tmp/n20_B_$n.json > /tmp/n20_B_$n.log 2>&1; rc=$?
  echo "exit $rc" >> /tmp/n20_B_$n.log
  stamp "$n on $sha [$p $*] exit $rc: $(sed 's/\x1b\[[0-9;]*m//g' /tmp/n20_B_$n.log | grep -E 'Test Files|^ +Tests |Duration' | sed 's/  */ /g' | tr '\n' ';' | cut -c1-260)"
}
stamp "F begin (pid $$)"
. /tmp/n25_queue
while [ ! -f /tmp/n22_stop ]; do hook; prio; sleep 3; done
stamp "F end"
