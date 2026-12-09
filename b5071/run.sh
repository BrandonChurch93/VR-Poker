#!/bin/bash
# run.sh <tag> <variant file> <hand or -> [film]   one read alone; log /dev/shm/b5071/<tag>.log
cd /home/user/workspace/wt-e9c
tag=$1; cp "$2" tests/page.b4797-uploads.test.ts
[ "$3" = "-" ] || export B5071_HAND=$3
s=$(TZ=America/Boise date '+%-I:%M:%S %p')
if [ "$4" = film ]; then NO_COLOR=1 npx vitest run --project browser tests/page.b4797-uploads.test.ts -t "film:" > /dev/shm/b5071/$tag.log 2>&1; else NO_COLOR=1 npx vitest run --project browser tests/page.b4797-uploads.test.ts > /dev/shm/b5071/$tag.log 2>&1; fi
e=$?; echo "READ $tag exit $e from $s to $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /dev/shm/b5071/$tag.log
pkill -9 -f ms-playwright/chromium 2>/dev/null; true
