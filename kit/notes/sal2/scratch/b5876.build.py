import re
R='/home/user/workspace/vr/'
f=R+'src/scenes/table/keysend.ts'; s=open(f).read()
a='import { REST_CLEAR_M, SEATS, placeOf } from "./layout";\n'
b='import { PLACES, REST_CLEAR_M, SEATS, placeOf } from "./layout";\n'
assert s.count(a)==1; s=s.replace(a,b)
a='  const to = freePlaceNear(things, t.id, placeOf(`money.${dealer}`).at, REST_CLEAR_M);\n'
b='  // SCRATCH (the lead\'s B5876 (3), Dec 10, 2026; Sal\'s scene\'s second builder, on a branch of his own; no landing before the table\'s\n  // builder\'s word): a seat with a place named `keys.<seat>` in the layout has the search asked for that place; a seat with none, or a\n  // search with no answer for it, takes the call that stood: the free place at his money.\n  const to = freePlaceNear(things, t.id, (PLACES.find((p) => p.id === `keys.${dealer}`) ?? placeOf(`money.${dealer}`)).at, REST_CLEAR_M) ?? freePlaceNear(things, t.id, placeOf(`money.${dealer}`).at, REST_CLEAR_M);\n'
assert s.count(a)==1; s=s.replace(a,b); open(f,'w').write(s)
f=R+'src/scenes/table/layout.ts'; s=open(f).read()
i=s.index('    key: 14, id: "money.Sal"'); j=s.index('\n  },\n',i)+len('\n  },\n')
e='''  {
    key: null, id: "keys.Sal", name: "Where the boss lays the keys he takes", colour: null, at: [-0.0359, -0.4657], on: "felt", seat: "Sal", madeBy: "table", inT: false,
    read: "not in T. SCRATCH (the lead's B5876 (3), Dec 10, 2026; Sal's scene's second builder; no landing before the table's builder's word). Nothing is made at it: the place the search is asked for on keys_lost (keysend.ts). 467.1 mm from the middle, 266.8 mm from the middle of his money's place, on his +x side of it",
    parts: [],
  },
'''
s=s[:j]+e+s[j:]; open(f,'w').write(s)
