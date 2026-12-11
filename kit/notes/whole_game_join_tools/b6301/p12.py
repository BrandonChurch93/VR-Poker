# B6560 (3): the built file's text at each place of the chain, so that each built name can be set beside its source by reading.
import sys
L=open(sys.argv[1],encoding='utf8',errors='replace').read().split('\n')
for spec in sys.argv[2:]:
    name,l,c=spec.split(':'); l=int(l); c=int(c); s=L[l-1]
    print(f"{name} {l}:{c}  | {s[max(0,c-1-int(60)):c-1]!r} >>> {s[c-1:c-1+150]!r}")
