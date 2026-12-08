#!/bin/bash
rm -f /tmp/s69/q23.done
bash /tmp/s69/rows_unit.sh dcc8bd3f3682826fb705f28d061205213bf2a47e jr
bash /tmp/s69/rows_unit.sh b932b68c4cbb736c62e4eb6b98cc6ed4ce33bf18 jb
echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q23.done
