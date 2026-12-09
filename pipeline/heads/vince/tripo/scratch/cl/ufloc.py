# scratch: upper_front.py's own reading with its inner numbers handed back (nothing written)
import sys, re, json
src=open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/upper_front.py').read()
src=src.replace('HERE = os.path.dirname(os.path.abspath(__file__))','HERE = "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo"')
a=src.index('    open(dst, "wb").write(bytes(raw))'); b=src.index('if __name__ == "__main__":')
src=src[:a]+'    return locals()\n\n\n'
def get(pair,tier,knobs):
    sv=sys.argv; sys.argv=['x','a','b','c',json.dumps(knobs)]; ns={}; exec(src,ns); sys.argv=sv
    return ns['one']('%s/vince-head.%s.glb'%(pair,tier),'/dev/null'), ns['C']
