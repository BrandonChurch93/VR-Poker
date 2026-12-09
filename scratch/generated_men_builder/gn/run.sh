#!/bin/bash
cd /tmp/gen/h19q || exit 1
O=/tmp/gen/wr/gn
s=$(date +%s); echo "glassnight --check on h19q (hold 8276f630's tree) START $(TZ=America/Boise date +%H:%M:%S)" >> $O/times
timeout 1500 npx tsx src/scenes/men/glassnight.tool.ts --check > $O/glassnight.log 2>&1; e=$?
echo "glassnight --check exit $e $(( $(date +%s) - s )) s (ended $(TZ=America/Boise date +%H:%M:%S))" >> $O/times
touch $O/done
