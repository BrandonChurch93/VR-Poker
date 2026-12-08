import re,sys
p='/tmp/wg/src/scenes/table/draw.ts'
s=open(p).read()
a='''<<<<<<< HEAD
        geom.setAttribute(CARD_HELD_SEAT_ATTR, heldAttr);
        const frontAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(52, initialRoom) * 4), 4);
        frontAttr.setUsage(THREE.DynamicDrawUsage);
        geom.setAttribute(CARD_FRONT_ATTR, frontAttr);
=======
        geom.setAttribute(CARD_HELD_ATTR, heldAttr);
>>>>>>> 3957f5e93
'''
assert s.count(a)==1
s=s.replace(a,'''        geom.setAttribute(CARD_HELD_SEAT_ATTR, heldAttr);
        const frontAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(52, initialRoom) * 4), 4);
        frontAttr.setUsage(THREE.DynamicDrawUsage);
        geom.setAttribute(CARD_FRONT_ATTR, frontAttr);
        const easedAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(52, initialRoom)), 1);
        easedAttr.setUsage(THREE.DynamicDrawUsage);
        geom.setAttribute(CARD_HELD_ATTR, easedAttr);
''')
i=s.index('<<<<<<< HEAD'); j=s.index('=======',i); k=s.index('>>>>>>> 3957f5e93',j)
mine=s[i+len('<<<<<<< HEAD\n'):j]
his=s[j+len('=======\n'):k]
his=his.replace('heldAttr','easedAttr').replace('const grown ','const grownE ').replace('grown.set','grownE.set').replace('(grown, 1)','(grownE, 1)')
s=s[:i]+mine+his+s[k+len('>>>>>>> 3957f5e93\n'):]
assert '<<<<<<<' not in s and '>>>>>>>' not in s
open(p,'w').write(s)
