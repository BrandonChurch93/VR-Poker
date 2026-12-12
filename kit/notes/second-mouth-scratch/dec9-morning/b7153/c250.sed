2s/c244.py <print limit> <label>/c250.py <print limit> <label> (c244.py through c250.sed; B7153 (3), one draw kept from casting)/
s/c244.py: label/c250.py: label/
s/with the shadow of ONE light off by my read tool (the shadow.intensity of that light alone at 0, the rest as the page sets them)/with ONE draw of his head kept from casting by my read tool (its castShadow alone false, every light as the page sets it; the lines below still say "shadows off" for that picture)/
s/^            P('THE PICK: .*$/            P('THE DRAW SWITCHED: %s; its castShadow was %s. Draws of his head before the switch (name, castShadow, receiveShadow): %s. After the picture: %s' % (rb.get('draw'), rb.get('was'), str(rb.get('drawsBefore'))[:300], str(rb.get('drawsAfter'))[:300]))/
s/THE READ-BACK after the picture: shadow.intensity 0 on/THE LIGHTS READ BACK after the picture (no light was switched; the count of the rest runs over all): shadow.intensity 0 on/
s/c244py/c250py/
