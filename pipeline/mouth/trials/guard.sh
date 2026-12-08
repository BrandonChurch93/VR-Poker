#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# guard.sh: waits until the 1-minute load is under 4 and 1,500 MB or more are free (B2057 (4)); gives up after 10 minutes
for i in $(seq 1 120); do
  L=$(cut -d' ' -f1 /proc/loadavg); M=$(free -m | awk 'NR==2{print $7}')
  awk -v l=$L -v m=$M 'BEGIN{exit !(l<4 && m>=1500)}' && { echo "guard ok load $L mem $M $(date +%T)"; exit 0; }
  sleep 5
done
echo "guard GAVE UP load $L mem $M"; exit 1
