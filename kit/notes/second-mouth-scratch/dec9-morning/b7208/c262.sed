2s#.*#\# c262.sh: made from c257.sh by c262.sed (B7208 (2)). The film tier read ONCE, the fourth copy alone (/tmp/t7208/base.sixNormals.film.glb: the third copy with the six odd hollow points 12493 to 12498 bearing the common normal), handed to the page, its own bytes. The page tool is c229.gen.mjs as pushed (182aace7dd6c), unchanged: the page as it stands, no light switched, no shadow off. Wall 300 s and my stops as before.#
s#c245\.gen\.#c229.gen.#g
20s#SC=/tmp/t7102/base.rimNormal.film.glb#SC=/tmp/t7208/base.sixNormals.film.glb#
36s#= e7d3b2f24be6 \] || F="\$F; the third copy is not e7d3b2f24be6"#= "$(cat $D/c260.fourth.sha 2>/dev/null)" ] || F="$F; the fourth copy is not as c260.py wrote it"#
s#O=\$D/c257\.\$N\.full\.txt#O=$D/c262.$N.full.txt#
s#^echo "c257, the one start#echo "c262, the one start#
s/B7181 (1), the third copy with that light off/B7208 (2), the fourth copy, the page as it stands/g
s/the third copy alone/the fourth copy alone/g
s/the shadow of man-top-donnie off/no light switched/g
