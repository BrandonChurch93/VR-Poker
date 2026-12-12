2s/c240.py <print limit> <label>  -- B7117 (2): the read by file of the ONE start's answer (c237.py through c240.sed)/c244.py <print limit> <label>  -- B7128 (1), the one-light form: the read by file of the answer of that start (c240.py through c244.sed)/
14s/c240.py: label/c244.py: label/
14s/with shadows off by my read tool (shadow.intensity 0 on every light, receiveShadow false on the draws of his head)/with the shadow of ONE light off by my read tool (the shadow.intensity of that light alone at 0, the rest as the page sets them)/
25,31c\
        rb = J['off']['hold'].get('c243')\
        if not rb: P('THE READ-BACK: NOT IN THE ANSWER. The switch is not shown to have held.')\
        else:\
            bf = rb.get('before', []); af = rb.get('after', []); pk = rb.get('pick'); mt = rb.get('mount') or [0, 0, 0]\
            P('THE LIGHTS before the switch: %d with a shadow (%s); castShadow true on %d. His head mount at %s.' % (len(bf), ', '.join('%s %d' % (t, sum(1 for l in bf if l[0] == t)) for t in sorted(set(l[0] for l in bf))), sum(1 for l in bf if l[3]), str(mt)))\
            for i, l in enumerate(bf):\
                P('   light %d%s: %s, name "%s", under "%s", castShadow %s, shadow.intensity %s, strength %s, at %s, %.3f from the mount' % (i, ' (THE ONE SWITCHED)' if i == pk else '', l[0], str(l[1])[:40], str(l[2])[:40], l[3], l[4], l[5], str(l[6]), sum((p - q) ** 2 for p, q in zip(l[6], mt)) ** 0.5))\
            P('THE PICK: light %s; a casting spot light above the mount was there: %s; its shadow.intensity was %s.' % (pk, rb.get('above'), rb.get('was')))\
            P('THE READ-BACK after the picture: shadow.intensity 0 on %d of %d (light %s); the rest as before on %d of %d; castShadow as before on %d of %d' % (\
                sum(1 for q in af if q[1] == 0), len(af), ', '.join(str(i) for i, q in enumerate(af) if q[1] == 0),\
                sum(1 for i, q in enumerate(af) if i != pk and i < len(bf) and q[1] == bf[i][4]), len(af) - 1,\
                sum(1 for i, q in enumerate(af) if i < len(bf) and q[0] == bf[i][3]), len(af)))
85s/c240py/c244py/
