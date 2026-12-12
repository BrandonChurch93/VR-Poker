1a # c224.sh: made from c218.sh by c224.sed (B7037 (3)). THE ONE START: the film tier read twice, the trial 6a754a5a then the copy 561730da, each handed to the page by the tool's own route from where it is kept. Nothing is laid in the run tree. The guards are c218.sh's, with two added (the two files' sha256).
s/c218\.gen/c224.gen/g
s|O=\$D/c218\.\$N\.full\.txt|O=$D/c224.$N.full.txt|
/^D=\/tmp\/l99; O=/a TR=/tmp/l11/s6650.film.glb; CP=/tmp/t6881/s6650.noSmileLeft.film.glb
s|C218_OUT=\$D/\$N node|C224_OUT=$D/$N C224_TRIAL=$TR C224_COPY=$CP node|
s/for t in rough film/for t in trial copy/
s/\[c218\]/[c224]/g
s/c218, the one start of B6994 (1), my tool that reads the page at the hold/c224, the one start of B7037 (3), my tool that reads the page at the hold on the film tier, the trial then the copy, each handed to the page/
/my chain is not 584c93763383/a [ "$(sha256sum $TR | cut -c1-8)" = 6a754a5a ] || F="$F; the trial is not 6a754a5a"
/my chain is not 584c93763383/a [ "$(sha256sum $CP | cut -c1-8)" = 561730da ] || F="$F; the copy is not 561730da"
/^echo "AFTER at/i echo "THE TWO FILES AFTER: trial $(sha256sum $TR | cut -c1-12), copy $(sha256sum $CP | cut -c1-12)"
