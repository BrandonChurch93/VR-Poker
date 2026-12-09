cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
i=0
for name in "the numbers are the lead's: 25 units by rank" "a call of the cut stops at 750 free credits" "a take of the cut that missed a check is made again once" "every unit of the cut is a unit of the plan as it stands, not held and spoken in a paper night, or has its takes in the ledger made on the cut"; do
  i=$((i+1))
  npx vitest run tests/sound.rest.test.ts -t "$name" > /tmp/look/mend/tt23/b2267/row$i.$1.log 2>&1; echo "row $i exit $?"
  rg -n "Tests  |Unhandled" /tmp/look/mend/tt23/b2267/row$i.$1.log | cut -c1-120
  rg -n "Error:|AssertionError" /tmp/look/mend/tt23/b2267/row$i.$1.log | head -2 | cut -c1-200
done
