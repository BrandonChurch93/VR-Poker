cd /tmp/gen/h19y || exit 1
W=/tmp/gen/wr/fold9
case "$1" in
row)
  echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before BASE row $2 (h19y, bfa3d3fa's handsteps.ts)" >> $W/times
  S=$(date +%s)
  npx vitest run tests/$2 2>&1 | gzip -9 > $W/b.row.$2.$3.log.gz; E=${PIPESTATUS[0]}
  echo "BASE row $2 exit $E $(( $(date +%s) - S )) s ($3, h19y, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
  echo "$2 $E $(( $(date +%s) - S )) $3" >> $W/b.rows.txt
  touch $W/b.row.$2.done ;;
probe)
  echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before BASE $2 seeds $4 (h19y)" >> $W/times
  cp $W/$3 tests/zz_$2.test.ts; S=$(date +%s)
  SEEDS=$4 npx vitest run --project unit tests/zz_$2.test.ts 2>&1 | gzip -9 > $W/b.$2.log.gz; E=${PIPESTATUS[0]}
  rm -f tests/zz_$2.test.ts
  echo "BASE $2 seeds $4 exit $E $(( $(date +%s) - S )) s (h19y, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
  touch $W/b.$2.done ;;
esac
