cd /home/user/workspace/VR-Poker
: > /tmp/zz/strip3.film.exits
for plan in "today:4,5,6,7" "today:8,9,10,11" "least:4,5,6,7" "least:8,9,10,11" "rise:4,5,6,7" "rise:8,9,10,11"; do
  n=$(echo "$plan" | tr ':,' '..')
  PLAN="$plan" TIER=film FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.foldstrip3 > /tmp/zz/strip3.film.$n.txt 2>&1
  echo "$plan exit=$?" >> /tmp/zz/strip3.film.exits
done
touch /tmp/zz/strip3.film.done
