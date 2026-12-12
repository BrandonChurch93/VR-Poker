#!/bin/bash
# B6818: the all-digit read: A twelve nights, C twelve nights, the third trial nights 14 and 16; one process, one after the other.
BUILD=55460d3f70028e48b43822c4565420f9e06a2f6e TAG=A NIGHTS="21 14 16 27 11 26 28 13 29 12 7 3" bash /dev/shm/b6262/b6818.f.sh
BUILD=33cc73f1a9c0d7918f735df1f2befe63fb8d3c5b TAG=C NIGHTS="21 14 16 27 11 26 28 13 29 12 7 3" bash /dev/shm/b6262/b6818.f.sh
BUILD=ff957454686567ddbf83111f9e5aa52ea206f56a TAG=T3 NIGHTS="14 16" bash /dev/shm/b6262/b6818.f.sh
echo "B6818 read DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/k/b6013/state
