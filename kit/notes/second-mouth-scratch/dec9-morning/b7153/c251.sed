2s#c249\.sh: made from c243\.sh by c249\.sed#c251.sh: made from c249.sh by c251.sed, the draw named hair in place of head; as c249.sh was made from c243.sh by c249.sed#
2s#(the draw named head)#(the draw named hair)#
2s#c249\.gen\.mjs is c243\.gen\.mjs through c249\.gen\.sed: five lines change#c251.gen.mjs is c249.gen.mjs through c251.gen.sed: one line changes, the name#
s/the draw head kept from casting/the draw hair kept from casting/g
3,$s#c249\.gen\.#c251.gen.#g
s#O=\$D/c249\.\$N\.full\.txt#O=$D/c251.$N.full.txt#
s#^echo "c249, the one start#echo "c251, the one start#
