# B16719 — last held image only

Base 68ec7b7aa2b4b0c509abc40f09d89dee0337fb2e. Candidate
b97908855a404deb72ce45f9a1a56f26c2f9197c. The independent scripted
B16713 receipt (470808f7c6f03beccea596f7e36baf64c30404c7) recorded
an index-to-centre miss of 193.586 mm on image 1151 between two images
below 0.001 mm. That route was not run again.

The shop has completed step 1150 when the men are drawn at tick 1151.
The held row still owns the dart (src/core/engine.ts:79–85,
src/shop/draw3d.ts:2664–2668, src/shop/stuck.ts:368–383). Previously
the hold pose required image tick strictly before throwTick, and no
return row yet existed. At equality only, keep the last held step
while this Vince row still identifies an away dart, unless its stuck
row or a current Vince release is already present. No cached pose,
change of hand availability, new action or change of shop time.

The synthetic snapshots use the observed centre and clocks, not the
original full scene. Both built tiers sampled 24 held images and the
first flight image. On images 1150, 1151 and 1152 the posed index_3_R
bone was within 0.000030 mm of the centre. This is a bone witness,
not a new surface measurement. Additional checks cover earlier shares,
all 14 return steps, expired or conflicting rows, unavailable R,
wrong object, unrelated older board dart, other men, and immutability.
The initial reach remains unresolved.

Three starts: setup with verified detached copies, a push blocked before
test by an unchanged sparse helper blob, then its exact object fetched
without checkout (03273e20522cd687745537e9673db1e108904a44), push
verified, and the sole test run with lazy fetch disabled. No earlier
guard or buyer runs. npm test -- tests/B16719/terminal.test.ts passed
5/5; scoped strict tsc with src/core/facts.d.ts, the puppet system
augmentation and the new test passed. No full-suite claim.

Raw B16719-final.log SHA256:
02ea4646b4662726a433133e5353709bfbf1853d5f48d7f515c97bb7aa912f72.
