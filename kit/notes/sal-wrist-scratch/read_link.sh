#!/bin/sh
h=$1
sed 's/\x1b\[[0-9;]*m//g' /tmp/zz/link.$h.log > /tmp/zz/link.$h.txt
rg "     Tests |Duration|EXIT=| × |AssertionError|THE LIST READ" /tmp/zz/link.$h.txt | cut -c1-600 | sort -u | head -12
