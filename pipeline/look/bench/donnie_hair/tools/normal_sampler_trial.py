"""A trial on a COPY of a head (B1762 (3), Donnie): the normal picture of the head's face material read WITHOUT its smaller copies (or with another rule), at 0 bytes of
pictures: only the file's JSON changes (one sampler more, the normal picture's texture pointed at it). The output glb is a trial copy, not a bound file.

  python3 -B normal_sampler_trial.py --head head.glb --out trial.glb [--json out.json] [--min 9729] [--also-colour]

--min: the glTF minFilter of the new sampler: 9729 linear, no smaller copies (default); 9728 nearest, none; 9985 linear, nearest smaller copy; 9987 as bound.
--also-colour: the colour picture's texture is pointed at the new sampler too.
Why: at seat size the card reads the normal picture's smaller copies, in which the strands' slopes are averaged away, so the hair shades as one soft mass; Brandon's
file has its strands as rows, which the card draws at every size.
"""
import sys, os, json, argparse, hashlib, copy
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json'); ap.add_argument('--min', type=int, default=9729); ap.add_argument('--also-colour', action='store_true'); ap.add_argument('--material', default='donnie_clay_face')
    a = ap.parse_args(); J, B = g.load(a.head); m = [x for x in J['materials'] if x['name'] == a.material][0]; ti = m['normalTexture']['index']; tex = J['textures'][ti]; old = copy.deepcopy(J['samplers'][tex['sampler']]) if 'sampler' in tex else {}
    new = dict(old); new['minFilter'] = a.min; J['samplers'] = J.get('samplers', []) + [new]; tex['sampler'] = len(J['samplers']) - 1; ch = ['normal']
    if a.also_colour: J['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['sampler'] = tex['sampler']; ch.append('colour')
    g.save(a.out, J, B)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/normal_sampler_trial.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'material': a.material, 'samplerBefore': old, 'samplerNow': new, 'picturesPointedAtIt': ch,
           'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'picturesBytesChanged': 0}
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps(out))

if __name__ == '__main__': main()
