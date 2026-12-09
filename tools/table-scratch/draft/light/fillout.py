import sys,re
root=sys.argv[1]
p=root+'/src/scenes/table/draw.ts'
s=open(p).read()
# 1. the names and the default
i=s.index('/**\n * The same for the cards the player holds (the lead\'s B1271, 4, Dec 5, 2026)')
j=s.index('/**\n * Per-instance card-state attribute for held-card lighting')
old=s[i:j]
assert 'HELD_CARD_FILL_YOU_FROM_DEFAULT' in old and old.count('/**')==2, old.count('/**')
s=s[:i]+'''/**
 * The cards the player holds have ONE fill, the light's (the lead's B1446, 3, Dec 6, 2026): src/world/lights.ts
 * adds it to this material by the card's own `cardHeld` number (CARD_HELD_ATTR, below) and declares its two
 * uniforms itself. The table's own fill at seat 4 (B1271, 4) is taken out; the row's number 4 stays, for the
 * card in front (CARD_FRONT_ATTR).
 */

'''+s[j:]
a='''    shader.uniforms.uHeldCardFillYou = HELD_CARD_FILL_YOU_UNIFORM;
    shader.uniforms.uHeldCardFillYouFrom = HELD_CARD_FILL_YOU_FROM_UNIFORM;
'''
assert s.count(a)==1; s=s.replace(a,'')
a='''uniform vec3 uHeldCardFill;\\nuniform vec3 uHeldCardFillYou;\\nuniform vec3 uHeldCardFillYouFrom;\\nvoid main() {'''
assert s.count(a)==1; s=s.replace(a,'''uniform vec3 uHeldCardFill;\\nvoid main() {''')
a='''          // A card in the player's hand (4): its own fill, from its own point.
          if (vCardHeldSeat > 3.5 && dot(uHeldCardFillYou, vec3(1.0)) > 0.0001) {
            vec3 hcN = normalize(vCardWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
            vec3 hcL = normalize(uHeldCardFillYouFrom - vCardWorldPos);
            float hcNdotL = max(dot(hcN, hcL), 0.0);
            reflectedLight.directDiffuse += diffuseColor.rgb * (uHeldCardFillYou * hcNdotL * 0.318309886);
          }
'''
assert s.count(a)==1; s=s.replace(a,'''          // A card in the player's hand (4): no fill here; the light's own, by cardHeld (src/world/lights.ts).
''')
assert 'HELD_CARD_FILL_YOU' not in s and 'uHeldCardFillYou' not in s
open(p,'w').write(s)

p=root+'/tests/table.pbr-and-budget.test.ts'
s=open(p).read()
n376=s.split('\n')[375]
a='''import { HELD_CARD_FILL_YOU_FROM_DEFAULT, HELD_CARD_FILL_YOU_FROM_NAME, HELD_CARD_FILL_YOU_NAME, buildTable, disposeTable, tableShapeCasts } from "../src/scenes/table/draw";'''
assert s.count(a)==1; s=s.replace(a,'''import { buildTable, disposeTable, tableShapeCasts } from "../src/scenes/table/draw";''')
i=s.index('''      // The player's held cards (the row's number 4; the lead's B1271, 4): their own fill and the point it comes''')
j=s.index('''      if (theirs) {''',i)
new='''      // The player's held cards (the row's number 4): the table adds no fill of its own to them and declares
      // none of its uniforms (the lead's B1446, 3, Dec 6, 2026: one owner of the cards' fill, the light, by the
      // card's cardHeld number; the rows that read the table's fill of B1271, 4 are carried in
      // tests/world.heldcards.test.ts).
      expect(shader.fragmentShader, `[${tier}] no fill of the table's on the player's cards`).not.toContain("uHeldCardFillYou");
      expect(shader.fragmentShader, `[${tier}] no gate at seat 4`).not.toContain("vCardHeldSeat > 3.5");
      expect(shader.uniforms.uHeldCardFillYou, `[${tier}] the table sets no uHeldCardFillYou`).toBeUndefined();
      expect(shader.uniforms.uHeldCardFillYouFrom, `[${tier}] the table sets no uHeldCardFillYouFrom`).toBeUndefined();
'''
s=s[:i]+new+s[j:]
assert s.split('\n')[375]==n376
open(p,'w').write(s)
