2s/c244.py <print limit> <label>/c253.py <print limit> <label> (c244.py through c253.sed; B7169 (1): the picture in white beside c245p, by px)/
s/c244.py: label/c253.py: label/
s/with the shadow of ONE light off by my read tool (the shadow.intensity of that light alone at 0, the rest as the page sets them)/with the shadow of that light off AND the draw head in a plain white material by my read tool (the lines below call this picture "shadows off")/
s/against the standing film as it stands (read at 6:44 AM)/against c245p, the standing film with the shadow of that light off alone (the lines below call c245p "the standing film")/
s#'film': D + '/c218p.film.json'#'film': D + '/c245p.second.json'#
/^            P('THE PICK: /a\
            P('THE MATERIAL of the draw head: was %s (a list: %s); after the picture the white one stands on it: %s, its type %s' % ((rb.get('mat') or [None] * 4)[0], (rb.get('mat') or [None] * 4)[3], (rb.get('mat') or [None] * 4)[1], (rb.get('mat') or [None] * 4)[2]))
/^            hS = \[i for i in inbox if K\[S\]\[i\] == 1\]; hF = /a\
            P('   BY PX, the hollow px of the box that are dark on c245p (x,y: Lum on c245p to Lum in white): %s' % ('; '.join('%d,%d: %.1f to %.1f%s' % (xy[i][0], xy[i][1], Lm[F][i] / 10.0, Lm[S][i] / 10.0, '' if K[S][i] == 1 else ' (now %s)' % nm(K[S][i])) for i in inbox if K[F][i] == 1 and Lm[F][i] < DARK * 10) or 'none'))\
            P('   OF THOSE: stay under 40 in white %d; at 40 or over in white %d' % (sum(1 for i in inbox if K[F][i] == 1 and Lm[F][i] < DARK * 10 and Lm[S][i] < DARK * 10), sum(1 for i in inbox if K[F][i] == 1 and Lm[F][i] < DARK * 10 and Lm[S][i] >= DARK * 10)))\
            P('   IN WHITE: hollow px of the box %d, under 40: %d, %s. The skin px of the box in white: %s; on c245p: %s. The hollow px of the box on c245p that are not dark, in white: %s' % (len(hS), sum(1 for i in hS if Lm[S][i] < DARK * 10), rngs([Lm[S][i] for i in hS]), rngs([Lm[S][i] for i in inbox if K[S][i] == 7]), rngs([Lm[F][i] for i in inbox if K[F][i] == 7]), rngs([Lm[S][i] for i in inbox if K[F][i] == 1 and Lm[F][i] >= DARK * 10])))
s/c244py/c253py/
