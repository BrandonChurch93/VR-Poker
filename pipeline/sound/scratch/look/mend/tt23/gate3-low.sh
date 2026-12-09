D=/tmp/look/mend/tt23
low=999999
while [ ! -f $D/gate3-whole.exit ]; do
  f=$(df -m /home/user | tail -1 | awk '{print $4}')
  if [ "$f" -lt "$low" ]; then low=$f; echo "$low $(TZ=America/Boise date '+%-I:%M:%S %p MT')" > $D/gate3-whole.free-low; fi
  sleep 15
done
