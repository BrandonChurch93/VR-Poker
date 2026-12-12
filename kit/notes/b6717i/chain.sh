#!/bin/bash
cd /home/user/wt
while ! grep -q "^exit" /dev/shm/b6717i/touchlate.new.out.txt; do perl -e 'select(undef,undef,undef,1)'; done
/dev/shm/b6717i/one.sh tests/table.turnshort.test.ts turnshort.new
/dev/shm/b6717i/one.sh tests/table.twonights.test.ts twonights.new
git checkout -q --detach 3366e198c9a3bf78121dcd516b02e471f2d9adda || exit 1
for f in handsteps touchtick touchlate turnshort twonights; do /dev/shm/b6717i/one.sh tests/table.$f.test.ts $f.old; done
git checkout -q scratch/inhand0743
echo done > /dev/shm/b6717i/chain.done
