cd /home/user/workspace/VR-Poker
O=/tmp/look/mouth/c22
export VRPOKER_AGENT=sound_owner_ninth
npx vitest run tests/shop.guard.test.ts tests/table.dealjoin.test.ts --reporter=default --reporter=json --outputFile=$O/gA.json > $O/gA.log 2>&1; echo $? > $O/gA.exit
git show HEAD:script/moments.json > script/moments.json
sha256sum script/moments.json | cut -c1-16 > $O/gB.sha
npx vitest run tests/shop.guard.test.ts --reporter=default --reporter=json --outputFile=$O/gB.json > $O/gB.log 2>&1; echo $? > $O/gB.exit
cp $O/moments.asitstands.json script/moments.json
sha256sum script/moments.json | cut -c1-16 > $O/gAfter.sha
echo done > $O/g.exit
