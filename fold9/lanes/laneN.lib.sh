cd /tmp/gen/h19z || exit 1
W=/tmp/gen/wr/fold9
probe() { # name src seeds
  echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before $1 seeds $3 (NARROW a643823a)" >> $W/times
  cp $W/$2 tests/zz_$1.test.ts; local S=$(date +%s)
  SEEDS=$3 npx vitest run --project unit tests/zz_$1.test.ts 2>&1 | gzip -9 > $W/n.$1.log.gz; local E=${PIPESTATUS[0]}
  rm -f tests/zz_$1.test.ts
  echo "NARROW $1 seeds $3 exit $E $(( $(date +%s) - S )) s (ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
}
row() { # file tag
  echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before row $1 (NARROW a643823a)" >> $W/times
  local S=$(date +%s)
  npx vitest run tests/$1 2>&1 | gzip -9 > $W/n.row.$1.$2.log.gz; local E=${PIPESTATUS[0]}
  echo "NARROW row $1 exit $E $(( $(date +%s) - S )) s ($2, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
  echo "$1 $E $(( $(date +%s) - S )) $2" >> $W/n.rows.txt
}
