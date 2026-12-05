# Laying-Step Faults (`pipeline/heads/sal_warp/target_surface.py`, commit `94020637`)

Recorded per B504 (4). All numerical bars passed on `sal_front.seed7.glb` (`widthDiff -1.52 mm`, `surfaceP95 0.02 mm`, `landmarkRms 1.82 mm`, `tests/faces.head.test.ts` 8/8), but the rendered front and side proofs showed the following visual/geometric faults that must be fixed before the laying step is used again on Sal or another head:

1. **Pinched creases at mouth corners, outer nostril rims, and glabella**
   - Cause: The kept-region blend width (`--target-keep-profile` midline/lip/eye-opening mask) transitions too abruptly from `weight = 1` (template) to `weight = 0` (laid TripoSG surface), creating sharp step folds where the two surfaces differ in depth.
   - Fix required: Widen the C2 blend skirt around the lip corners, alar rims, and glabella (12–18 mm smooth ramp) and run boundary-band tangential/normal Laplacian fairing across the transition zone rather than clamping a hard step.

2. **Collapsed `ballW/W` (`0.188` vs sheet `0.404`) and short `tip->sub/D` (`0.011` vs `0.081`)**
   - Cause: The pinched nostril notches at ~39 px from midline beat the wider alar wings (~71 px) in `measure_proof.py`'s horizontal gradient peak search, and keeping the narrow template midline without blending the alar wings left the subnasale-to-tip setback flat.
   - Fix required: Blend the alar wing width smoothly from the target or template without creating inner-nostril notches, and verify `tip->sub/D` against P1 after the profile blend.

3. **Eyes small, too far apart, unhooded; flat-bar brows**
   - Cause: `target_surface.py` shifted each eye rigidly toward the target's outer-canthus-biased mark without re-scaling the template eye socket/lid hood or carrying the brows' arch contour.
   - Fix required: Drive eye spacing and ear placement strictly from verified iris-centre and ear-root marks on the target, keep the hooded upper-lid geometry, and transfer brow curvature onto the laid brow-ridge normal.

4. **Profile band colour mismatch vs laid skin**
   - Cause: The kept profile band retained the template's base vertex colour/shading while the laid cheeks took the target's steeper surface curvature under the proof lamp.
   - Fix required: Re-bake or unify skin albedo and roughness across the entire laid+kept surface after the final fairing pass.

5. **Hair fringe stops above the ear; jagged nape step and lower-jaw vertical ridge**
   - Cause: Trimming the TripoSG mesh at a flat horizontal plane above the suit collar left a sharp open border across the nape and lower jaw, causing the template neck to drop steeply off the trimmed edge; hair was not re-projected onto the laid occiput/nape.
   - Fix required: Blend the lower-jaw/nape transition smoothly onto a continuous cylindrical neck collar (no flat horizontal trim cliff), and project the hair cap/fringe onto the laid skull all the way down behind the ear to the nape.
