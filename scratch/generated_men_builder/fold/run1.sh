#!/bin/bash
cd /tmp/gen/h19f
W=/tmp/gen/wr/fold3
cp $W/zz_folddump.test.ts tests/.zzf.tmp && mv -f tests/.zzf.tmp tests/zz_folddump.test.ts
s=$(date +%s)
FOLD_OUT=$W/before npx vitest run --project unit tests/zz_folddump.test.ts > $W/dump.before.log 2>&1
echo "dump before exit $? $(( $(date +%s)-s )) s" >> $W/times
rm -f tests/zz_folddump.test.ts
cp $W/foldhand.ts src/scenes/men/.fh.tmp && mv -f src/scenes/men/.fh.tmp src/scenes/men/foldhand.ts
cp $W/vince.man.ts src/scenes/vince/built/.m.tmp && mv -f src/scenes/vince/built/.m.tmp src/scenes/vince/built/man.ts
cp $W/donnie.man.ts src/scenes/donnie/built/.m.tmp && mv -f src/scenes/donnie/built/.m.tmp src/scenes/donnie/built/man.ts
s=$(date +%s)
npx tsc --noEmit > $W/tsc.log 2>&1
echo "tsc exit $? $(( $(date +%s)-s )) s" >> $W/times
cp $W/zz_folddump.test.ts tests/.zzf.tmp && mv -f tests/.zzf.tmp tests/zz_folddump.test.ts
s=$(date +%s)
FOLD_OUT=$W/after npx vitest run --project unit tests/zz_folddump.test.ts > $W/dump.after.log 2>&1
echo "dump after exit $? $(( $(date +%s)-s )) s" >> $W/times
rm -f tests/zz_folddump.test.ts
s=$(date +%s)
npx vitest run --project unit tests/men.foldcard.test.ts > $W/foldcard.after.log 2>&1
echo "men.foldcard exit $? $(( $(date +%s)-s )) s" >> $W/times
touch $W/run1.done
