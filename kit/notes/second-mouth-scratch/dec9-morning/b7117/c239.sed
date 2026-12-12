2s#.*#\# c239.sh: made from c236.sh by c239.sed (B7117 (2)). THE ONE START: the film tier read ONCE, the standing film alone (handed to the page, its own bytes), with the page's shadows off by my read tool alone: c239.gen.mjs, made from c229.gen.mjs by c239.gen.sed, sets shadow.intensity 0 on every light of the scene and receiveShadow false on every draw of his head before the picture, and reads both back after it. No src line. The tool names its answer <label>.second.json; it is the standing film's with shadows off.#
s/B7102 (1)/B7117 (2)/g
s/the third copy alone/the standing film alone, shadows off/g
s#SC=/tmp/t7102/base.rimNormal.film.glb#SC=/tmp/s113/base.film.glb#
s#G=\$D/c229\.gen\.mjs#G=$D/c239.gen.mjs#
s#c229\.gen\.sha#c239.gen.sha#g
s#|c229\.gen\.mjs'#|c239.gen.mjs'#
s#"\$(cat \$D/c235\.third\.sha 2>/dev/null)"#1b847a62d9b9#
s#the third copy is not as c235.py wrote it#the standing film is not 1b847a62d9b9#
s#the made tool is not as c218gen.sh wrote it#the made tool is not as its sha file says#
s#O=\$D/c236\.\$N\.full\.txt#O=$D/c239.$N.full.txt#
s#^echo "c236, the one start#echo "c239, the one start#
s#, the third copy \$(sha256sum \$SC#, the third copy $(sha256sum /tmp/t7102/base.rimNormal.film.glb | cut -c1-12), the file handed in $(sha256sum $SC#
