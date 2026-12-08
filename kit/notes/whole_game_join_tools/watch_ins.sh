#!/bin/sh
while ! grep -q "top_collar on 5dd2e808" /tmp/n20_chain.log; do sleep 5; done
[ -f /tmp/n20_insert.next ] && mv /tmp/n20_insert.next /tmp/n20_insert
