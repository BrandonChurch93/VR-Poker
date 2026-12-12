2s/.*/# c240.py <print limit> <label>  -- B7117 (2): the read by file of the ONE start's answer (c237.py through c240.sed). No make, no start, no page./
3,5c\
#  Reads my kept answers: <label>.second.json (so named by the page tool; it is the standing film's with shadows off by my\
#  read tool: shadow.intensity 0 on every light, receiveShadow false on the draws of his head) and c218p.film.json (the\
#  standing film 1b847a62 as it stands, read at 6:44 AM). First the read-back of the switch after the picture. Per patch: the check's number (dark px of the piece in the
s/'third'/'off'/g
s/c237\.py: label/c240.py: label/
s/The third copy e7d3b2f24be6 (.*) against the standing film 1b847a62 (read at 6:44 AM)/The standing film 1b847a62 with shadows off by my read tool (shadow.intensity 0 on every light, receiveShadow false on the draws of his head) against the standing film as it stands (read at 6:44 AM)/
s/the third copy/shadows off/g
s/c237py\./c240py./
/P('%s: %s; tier %s; read in/a\
        rb = J['off']['hold'].get('c239')\
        if not rb: P('THE READ-BACK: NOT IN THE ANSWER. The switch is not shown to have held.')\
        else:\
            lt = rb.get('lights', []); ms = rb.get('meshes', [])\
            P('THE READ-BACK after the picture: lights with a shadow %d (%s); of them castShadow true %d; shadow.intensity 0 on %d of %d. Draws of his head %d (%s); receiveShadow false on %d of %d' % (\
                len(lt), ', '.join('%s %d' % (t, sum(1 for l in lt if l[0] == t)) for t in sorted(set(l[0] for l in lt))), sum(1 for l in lt if l[1]), sum(1 for l in lt if l[2] == 0), len(lt),\
                len(ms), ', '.join(str(m[0]) for m in ms)[:120], sum(1 for m in ms if m[1] is False), len(ms)))
