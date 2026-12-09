#!/bin/bash
# B5188 (7): Sal's fit by its command on the landed pair (film a461f884, rough b59581fc) as the unread line holds it at e6e3f29d, then the bytes rows by their command.
cd /dev/shm/wtsal || exit 1
C=e6e3f29d8f539410bb0c638b17ff86de4d10ab18
echo "start $(date +%T) load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') MB root $(df -m / | tail -1 | awk '{print $4}') MB"
bash pipeline/mouth/build.sh sal $C public/assets/men; echo "build exit $? $(date +%T)"
python3 pipeline/mouth/bytes_record.py sal $C public/assets/men; echo "bytes_record exit $? $(date +%T)"
echo "end root $(df -m / | tail -1 | awk '{print $4}') MB"; git status --short
echo d > /dev/shm/mi/sal7/fit.done
