#!/bin/bash
# film.sh: the film page fed from /tmp (a read): the standing picture swapped in (the null), then two forms of the field in the colour picture alone
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf /tmp/wp/b1/outf; rm -f /tmp/wp/b1/film.done
node /tmp/wp/b1/page_draw_film.mjs --out /tmp/wp/b1/outf null=/tmp/wp/b1/f/null c8_20_0=/tmp/wp/b1/f/8_20 c14_12_6=/tmp/wp/b1/f/14_12_6 > /tmp/wp/b1/outf.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/b1/outf.log
cd /tmp/wp/b1 && rm -f tabf.txt && PYTHONDONTWRITEBYTECODE=1 nice -n 5 python3 tab.py outf tabf.txt
touch film.done
