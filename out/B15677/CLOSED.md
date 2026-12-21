# B15677 — closed red; do not join

Three starts consumed. No retry, change of test, or claim of clearance.
AX base 981a624b62ec217424b41c3783741d216dd2ef9c. Test SHA-256 throughout:
46e64f4737460c78bf1944051e8029e03a7d943731aa5d3052f2431393ca57df.

1. [Collection failure](red.log) on 80bb0930f2d003340144fb47c02d8279c74a0e6b. A sparse checkout omitted a JSON dependency; restored pinned dependencies only.
2. [Red](red-2.log) on f8beea50ca574741fb0c4bd340ccbc8d4767d03b. Physical grip, release and landing with a receipt fixture left the camera on the floor and both counts at one. 26 passed, one failed.
3. [Final](final-3.log) on ed203d273f4c22a1101c8895fa4772c1d0f6162d after lead review. The original failure passed; 25 passed and two visibility cases failed. The test's watching pose faces horizontally toward positive z. The floor drop is below that pose's 70-degree vertical field by inspection of the fixture and sight calculation. Neither failed assertion establishes that the object was visible. Visible-item protection remains unproven.

This was a focused test only, not a live night, hardware run or gate. No product code or tests changed after start three.
