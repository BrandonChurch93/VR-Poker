# B7633 5: the ONE text of each of the two launches (GRANTED by B7633): Donnie's feltStrength (lights.ts 160) as a
# served text: 0.14 becomes 0.00 (F0), then 1.40 (F10). His row's first three lines pin it. The reach stays 0.05; no
# file changed. Sourced, not run alone.
export RUN_F0_WHAT="Donnie's feltStrength (lights.ts 160) served as 0.00; all else as shipped"
export RUN_F0_RE='(donnie:\s*\{\s*grade:\s*\[1\.92,\s*2\.48,\s*2\.28\],\s*roughMin:\s*0\.91,\s*feltStrength:)\s*0\.14\b'
export RUN_F0_TO='$1 0.00'
export RUN_F10_WHAT="Donnie's feltStrength (lights.ts 160) served as 1.40; all else as shipped"
export RUN_F10_RE='(donnie:\s*\{\s*grade:\s*\[1\.92,\s*2\.48,\s*2\.28\],\s*roughMin:\s*0\.91,\s*feltStrength:)\s*0\.14\b'
export RUN_F10_TO='$1 1.40'
