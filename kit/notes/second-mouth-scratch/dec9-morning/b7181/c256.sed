2s/c244.py <print limit> <label>/c256.py <print limit> <label> (c244.py through c256.sed; B7181 (1): the third copy with the shadow of that light off beside c245p, by px)/
s/c244.py: label/c256.py: label/
s/with the shadow of ONE light off by my read tool (the shadow.intensity of that light alone at 0, the rest as the page sets them)/THE THIRD COPY (the rim normal, e7d3b2f24be6) with the shadow of that light off by my read tool (the lines below call this picture \"shadows off\")/
s/against the standing film as it stands (read at 6:44 AM)/against c245p, the standing film with the shadow of that light off alone (the lines below call c245p \"the standing film\")/
s#'film': D + '/c218p.film.json'#'film': D + '/c245p.second.json'#
/^            hS = \[i for i in inbox if K\[S\]\[i\] == 1\]; hF = /a\
            P('   BY PX, the hollow px of the box that are dark on c245p (x,y: Lum on c245p to Lum on the third copy): %s' % ('; '.join('%d,%d: %.1f to %.1f%s' % (xy[i][0], xy[i][1], Lm[F][i] / 10.0, Lm[S][i] / 10.0, '' if K[S][i] == 1 else ' (now %s)' % nm(K[S][i])) for i in inbox if K[F][i] == 1 and Lm[F][i] < DARK * 10) or 'none'))\
            P('   OF THOSE: stay under 40 on the third copy %d; at 40 or over on the third copy %d' % (sum(1 for i in inbox if K[F][i] == 1 and Lm[F][i] < DARK * 10 and Lm[S][i] < DARK * 10), sum(1 for i in inbox if K[F][i] == 1 and Lm[F][i] < DARK * 10 and Lm[S][i] >= DARK * 10)))\
            P('   THE OTHERS: hollow px of the box at 40 or over on c245p %d; of them under 40 on the third copy %d; on the third copy %s; on c245p %s' % (sum(1 for i in inbox if K[F][i] == 1 and Lm[F][i] >= DARK * 10), sum(1 for i in inbox if K[F][i] == 1 and Lm[F][i] >= DARK * 10 and Lm[S][i] < DARK * 10), rngs([Lm[S][i] for i in inbox if K[F][i] == 1 and Lm[F][i] >= DARK * 10]), rngs([Lm[F][i] for i in inbox if K[F][i] == 1 and Lm[F][i] >= DARK * 10])))
s/c244py/c256py/
