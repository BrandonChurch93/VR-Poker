#!/bin/bash
# bisread.sh <short8>: the lines of one bis log that are read.
L=/home/user/see/b5897/bis.$1.log
rg -n "HEAD|START|END|Test Files|      Tests |TREE NOT|SOMETHING|NO CHECKOUT" $L | cut -c1-200
rg -o "THE LIST READ \([0-9]+ items|[0-9]+ ticks, [0-9]+ steps of the men's cards|over 60 mm by the table [0-9]+ \([^)]*\), the largest [0-9.]+ mm at tick [0-9]+, card.[0-9]+, [A-Za-z]+ doing \"[^\"]*\"" $L | head -4
