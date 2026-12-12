p='/home/user/workspace/vr/tests/scene.sal.collar.browser.test.ts'
s=open(p).read()
a='describe("B1626 (3), B1656 (5), B1703 (3) & B1712 (1)(2): Sal collar, tie, and vest pixels, CIELAB, and film tie specular", () => {\n'
assert s.count(a)==1
s=s.replace(a,open('/tmp/k/thirteen/row/consts.ts').read()+'\n'+open('/tmp/k/thirteen/row/fn.ts').read()+'\n'+a)
b='  it("B1759 (3) & B1790 (2): built tie at rest shows V1\'s diagonal stripes'
assert s.count(b)==1
s=s.replace(b,open('/tmp/k/thirteen/row/it.ts').read()+b)
open(p,'w').write(s)
