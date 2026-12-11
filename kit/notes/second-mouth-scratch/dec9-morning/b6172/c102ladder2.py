# a read at rest: the page's grade (as copied in c102shares.py, from bcbbbe7c's sampler and look) laid over a px that holds t of 16 samples
# of a flat part and black for the rest. Prints what each flat picture would read for t = 0 to 16. Makes nothing, draws nothing, steps no
# knob, changes no file, reads no picture.
src = open('/tmp/l99/c102shares2.py').read().split('white = grade')[0]
exec(src)
print('t of 16 | outline picture, Lum (tooth white, rest black) | parts picture: tooth 1 1 0 over black | hollow 0 0 1 over black | skin 1 1 1 over black, min channel')
first = None
for t in range(17):
    o = lum(grade((t / 16,) * 3))
    if first is None and o > 127: first = t
    print('%2d | %5.1f | %s | %s | %5.1f' % (t, o, ' '.join('%3d' % round(v) for v in grade((t / 16, t / 16, 0))),
                                             ' '.join('%3d' % round(v) for v in grade((0, 0, t / 16))), min(grade((t / 16,) * 3))))
print('the outline picture passes Lum 127 first at %d of 16 samples of tooth; half a px of tooth (8 of 16) reads Lum %.1f' % (first, lum(grade((0.5,) * 3))))
sk = [t for t in range(17) if min(grade((t / 16,) * 3)) > 127][0]
print('the parts picture reads all channels over 127 (the test\'s "skin") first at %d of 16 samples of skin over black' % sk)
