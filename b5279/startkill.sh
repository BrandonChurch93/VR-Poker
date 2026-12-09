#!/bin/bash
# runs start.sh and stops the recorder (SIGTERM to its node) as soon as its state holds the plan and take.json is kept
FMT=$1; SEC=$2; DIR=$3
(set -m; /dev/shm/s16/start.sh $FMT $SEC $DIR > $DIR.log 2>&1 &)
S=$DIR/sixteen/clip.state.json
t0=$(date +%s)
until [ -f $DIR/sixteen/take.json ] && python3 -c "import json,sys; s=json.load(open('$S')); sys.exit(0 if s.get('plan') else 1)" 2>/dev/null; do
  sleep 0.2; grep -q '^exit ' $DIR.log 2>/dev/null && { echo "the recorder ended by itself"; tail -3 $DIR.log; exit 1; }
  [ $(( $(date +%s)-t0 )) -gt 600 ] && { echo "600 s gone"; exit 1; }
done
PID=$(python3 -c "import json; print(json.load(open('$S'))['pid'])")
echo "plan and take kept after $(( $(date +%s)-t0 )) s; the recorder's node is $PID; SIGTERM"
kill -TERM $PID; sleep 2; kill -0 $PID 2>/dev/null && echo "still alive" || echo "gone"
pkill -f 'ms-playwright/chromium' ; sleep 1; pgrep -fc 'ms-playwright/chromium'
python3 - <<PY
import json; s=json.load(open('$S')); p=s['plan']
print({k:v for k,v in s.items() if k not in ('plan','site','request')}); print('site',s['site']); print('plan',{k:v for k,v in p.items() if k!='chunks'}, len(p['chunks']),'chunks')
PY
ls $DIR/sixteen | tr '\n' ' '; du -sm $DIR | cut -f1
