D=/tmp/look/mend/tt23
low=999999
n=0
while [ ! -f $D/gate5-whole.exit ]; do
  f=$(df -m /home/user | tail -1 | awk '{print $4}')
  n=$((n+1))
  if [ "$f" -lt "$low" ]; then low=$f; echo "$low $(TZ=America/Boise date '+%-I:%M:%S %p MT')" > $D/gate5-whole.free-low; fi
  sleep 2
done
echo "$n" > $D/gate5-whole.free-samples
