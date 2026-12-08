cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
D=/tmp/look/mend/b3520
b=$(TZ=America/Boise date '+%-I:%M:%S %p')
npx vitest run --project unit tests/zz-scratch-b3520-5.test.ts > $D/nights.log 2>&1
echo "vitest exit $? $b to $(TZ=America/Boise date '+%-I:%M:%S %p MT')" > $D/nights.done
