#!/bin/bash
# pair.sh <name> <form json>: rough close then film close
D=/tmp/k/thirteen/wide
$D/one.sh $1_rough_close rough "" "$2"; sleep 10
$D/one.sh $1_film_close film "" "$2"
echo ALL > $D/$1.pair.done
