# B7696 4, 5: the texts of the ONE start GRANTED by B7696. Measuring texts, not mends; the served copy alone; no file
# changes. Sourced by b7696_start.sh. P and X1's texts are b7678_env.sh's own (reach 5.0, R1's grade), not typed again.
# S1: X1's texts and the top's castShadow false: "men[seat].top.castShadow = menCast" (lights.ts 1074, served 941).
# S2: X1's texts and the lamp's castShadow false. MISS OF MINE, said before the start: my paper f58da9fc7 names line 908
#     ("lamp.castShadow = true"); line 1052 (served 919) sets "lamp.castShadow = live.lamp > 0" on every frame and would
#     undo a change at 908. To hold the ruling's own words (the lamp's castShadow false) the text changed is line 1052.
# S3 (B7696 5): X1's texts and the LIGHTS' sheen off on his face material only: inside the wrap's own text (lights.ts
#     1511, served 1253) "reflectedLight.directSpecular = vec3( 0.0 );" is set at each light. The surround's sheen
#     (indirect) is NOT touched. The pattern takes the escape before "float hw" as the file has it or as served (a tab).
# F5, written before any run (hand reckoning: roughMin 0.91, sheen small): S3 PATCH in 0.259..0.2817, CHEEK in
#     0.366..0.3982, P/C in 0.68..0.73. A fall of more than 0.08 of either level: FELL.
# Six or seven groups; in the TO text $11.728 is group 1 then 1.728 (there is no group 11); served lines keep their count
# in S1 and S2; S3 adds no line to the served text (the new text sits inside one string).
. ./b7678_env.sh
TOX='$11.728$22.678$32.462$4 5.0'
export RUN_S1_WHAT="X1's texts (reach 5.0, R1's grade) and the top's castShadow false (lights.ts 1074)"
export RUN_S1_RE="$P"'([\s\S]*?men\[seat\]\.top\.castShadow\s*=\s*)menCast\b'
export RUN_S1_TO="$TOX"'$5false'
export RUN_S2_WHAT="X1's texts (reach 5.0, R1's grade) and the lamp's castShadow false on every frame (lights.ts 1052)"
export RUN_S2_RE="$P"'([\s\S]*?lamp\.castShadow\s*=\s*)live\.lamp\s*>\s*0'
export RUN_S2_TO="$TOX"'$5false'
export RUN_S3_WHAT="X1's texts (reach 5.0, R1's grade) and the lights' sheen off on his face material (inside the wrap's text, lights.ts 1511)"
export RUN_S3_RE="$P"'([\s\S]*?headSkinWrap \*/)(\\n(?:\\t|\t)float hw\b)'
export RUN_S3_TO="$TOX"'$5\n\treflectedLight.directSpecular = vec3( 0.0 );$6'
