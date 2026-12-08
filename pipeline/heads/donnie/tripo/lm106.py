import numpy as np, onnxruntime as ort
from PIL import Image, ImageDraw
s = ort.InferenceSession('/tmp/fit/2d106det.onnx', providers=['CPUExecutionProvider'])
inp = s.get_inputs()[0]; print(inp.name, inp.shape)
def detect(path, name, box=(270, 290, 570, 680), k=1.5):
    im = Image.open(path).convert('RGB')
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2; side = max(box[2] - box[0], box[3] - box[1]) * k
    crop = im.crop((int(cx - side / 2), int(cy - side / 2), int(cx + side / 2), int(cy + side / 2))).resize((192, 192), Image.BILINEAR)
    a = np.asarray(crop).astype(np.float32)                 # RGB, 0..255, mean 0 std 1
    out = s.run(None, {inp.name: a.transpose(2, 0, 1)[None]})[0].reshape(-1, 2)
    L = (out + 1) * 96 * (side / 192) + np.array([cx - side / 2, cy - side / 2])
    np.save('/tmp/fit/lm106_%s.npy' % name, L)
    big = im.resize((im.width * 2, im.height * 2)); d = ImageDraw.Draw(big)
    for i, (x, y) in enumerate(L):
        d.ellipse([2 * x - 2, 2 * y - 2, 2 * x + 2, 2 * y + 2], fill=(0, 255, 0)); d.text((2 * x + 3, 2 * y - 4), str(i), fill=(255, 255, 0))
    big.crop((400, 500, 1280, 1500)).save('/tmp/fit/lm106_%s.png' % name)
detect('/tmp/tripo/r2/film/front.png', 'new'); detect('/tmp/fit/old_r/front.png', 'old')
a = Image.open('/tmp/fit/lm106_old.png'); b = Image.open('/tmp/fit/lm106_new.png'); W = Image.new('RGB', (1770, 1000)); W.paste(a, (0, 0)); W.paste(b, (890, 0)); W.save('/tmp/fit/lm106_both.png')
