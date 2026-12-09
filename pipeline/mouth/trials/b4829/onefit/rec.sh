#!/bin/bash
cd /tmp/wtsr1; rm -f /tmp/salB/onefit/rec.done
python3 pipeline/mouth/laugh_strip.py public/assets/men pipeline/mouth/built/sal.laughstrip.json; echo "laugh_strip rc $? $(date +%T)"
python3 pipeline/mouth/bytes_record.py sal 3fe18e02b805c511ad6d35b2af43ce0afccdede9 public/assets/men; echo "bytes_record rc $? $(date +%T)"
echo done > /tmp/salB/onefit/rec.done
