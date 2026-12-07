import sys
from PIL import Image, ImageDraw
tier, tag, sfx = sys.argv[1], sys.argv[2], sys.argv[3]
poses = ['you', 'sal', 'cards', 'rest', 'laugh']; box = (380, 380, 980, 700)
W = box[2] - box[0]; H = box[3] - box[1]; im = Image.new('RGB', (W * 2 + 6, (H + 4) * len(poses)), (255, 255, 255)); d = ImageDraw.Draw(im)
for i, p in enumerate(poses):
    a = Image.open(f'now/donnie-head.{tier}.{p}.png').convert('RGB').crop(box); b = Image.open(f'{tag}/donnie-head.{tier}{sfx}.{p}.png').convert('RGB').crop(box)
    im.paste(a, (0, i * (H + 4))); im.paste(b, (W + 6, i * (H + 4))); d.text((6, i * (H + 4) + 4), f'{tier} {p}: now', fill=(255, 255, 0)); d.text((W + 12, i * (H + 4) + 4), f'{tier} {p}: {tag}', fill=(255, 255, 0))
im.save(f'{tag}/board.{tier}.png'); print(im.size)
