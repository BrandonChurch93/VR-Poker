cd /tmp/wt
: > /tmp/draft/m8/alt_seg10b.txt
for i in $(seq 1 60); do
  cp /tmp/draft/m8/landing.pre10.ts src/scenes/table/landing.ts
  node zz_page.mjs o probe 2>&1 | rg -o "all [0-9.]+ MB; five frames [0-9.]+ MB \([^)]*\)" | sed "s/^/OLD /" >> /tmp/draft/m8/alt_seg10b.txt
  cp /tmp/draft/m8/landing.seg10.ts src/scenes/table/landing.ts
  node zz_page.mjs n probe 2>&1 | rg -o "all [0-9.]+ MB; five frames [0-9.]+ MB \([^)]*\)" | sed "s/^/NEW /" >> /tmp/draft/m8/alt_seg10b.txt
done
cp /tmp/draft/m8/landing.pre10.ts src/scenes/table/landing.ts
rm -f zz_*; rm -rf /tmp/draft/m8/site_*
echo done > /tmp/draft/m8/alt_seg10b.flag
