# B7591 3: the four texts of the ONE start (the one named in B7586_5_ONE_SHORT_PAPER.md (iv)); one replaced text of
# lights.ts as served per run, all else as shipped, no file changed. Sourced, not run alone.
export RUN_X_RULING="B7591 3"
export RUN_W_WHAT="Donnie's wrap (lights.ts 890, HEAD_WRAP_BY_MAT.donnie_clay_face) 0.05 becomes 0.5; him alone"
export RUN_W_RE='donnie_clay_face:\s*0?\.05\b'
export RUN_W_TO='donnie_clay_face: 0.5'
export RUN_C_WHAT="the men's spots' cone (lights.ts 989, spot.angle of placeMenSpot) becomes 60 degrees; three men, top and fill"
export RUN_C_RE='spot\.angle\s*=\s*THREE\.MathUtils\.degToRad\(\s*spec\.angleDegrees\s*\)'
export RUN_C_TO='spot.angle = THREE.MathUtils.degToRad(60)'
export RUN_B2_WHAT="lamp-bounce times 2 (lights.ts 1092): bounce.intensity = live.bounce becomes live.bounce * 2; the whole room"
export RUN_B2_RE='\bbounce\.intensity\s*=\s*live\.bounce\s*;'
export RUN_B2_TO='bounce.intensity = live.bounce * 2;'
export RUN_G4_WHAT="lamp-bounce's sky a grey at four times its linear level (lights.ts 969): new THREE.Color(g.lamp.bounce.sky) becomes new THREE.Color(3.269948, 3.269948, 3.269948)"
export RUN_G4_RE='new\s+THREE\.Color\(\s*g\.lamp\.bounce\.sky\s*\)'
export RUN_G4_TO='new THREE.Color(3.269948, 3.269948, 3.269948)'
