cd /home/user/workspace/VR-Poker
B=out/work/men/b6036
{
echo "TREE $(git rev-parse HEAD | cut -c1-8) with what git status shows: [$(git status --short)]; men.facereads $(sha256sum tests/men.facereads.test.ts | cut -c1-12)"
echo "DISK BEFORE $(df -m / | tail -1 | awk '{print $4}') MB"
echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"
NO_COLOR=1 npx vitest run --project unit tests/men.facereads.test.ts 2>&1
echo "EXIT $? END $(TZ=America/Boise date '+%-I:%M:%S %p')"
echo "DISK AFTER $(df -m / | tail -1 | awk '{print $4}') MB"
} > $B/r6082.facereads.raw.txt 2>&1
echo done > $B/r6082.done.txt
