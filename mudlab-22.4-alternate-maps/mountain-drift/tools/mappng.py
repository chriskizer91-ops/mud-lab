"""The map's picture with its roads drawn bold, names, a scale and a height profile:
   python tools/mappng.py MAP.rgb ROADS.json OUT.png [design]   (MAP.rgb from tools/map.js, ROADS.json from tools/probe.js)
   'design' adds a grid with the map's own coordinates every 200 m (for laying out roads), and no names."""
import sys, json
from PIL import Image, ImageDraw, ImageFont
rgb, rj, out = sys.argv[1], sys.argv[2], sys.argv[3]; design = len(sys.argv) > 4
M = json.load(open(rgb + '.json')); R = json.load(open(rj)); nx, nz, m, u0, v0 = M['nx'], M['nz'], M['m'], M['u0'], M['v0']
im = Image.frombytes('RGB', (nx, nz), open(rgb, 'rb').read())
S = 1 if design else 1
def font(sz, bold=True):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf']:
        try: return ImageFont.truetype(p, sz)
        except Exception: pass
    return ImageFont.load_default()
P = lambda u, v: ((u - u0) / m, (v - v0) / m)
KC = [(150, 92, 40), (236, 230, 214), (28, 30, 38)]; KN = ['DIRT', 'GRAVEL', 'ASPHALT']
d = ImageDraw.Draw(im)
if design:
    f = font(11, False)
    for u in range(-3000, 3001, 200):
        x = P(u, 0)[0]; d.line([(x, 0), (x, nz)], fill=(255, 255, 0) if u % 1000 == 0 else (255, 255, 255), width=1); d.text((x + 2, 2), str(u), fill=(255, 255, 0), font=f)
    for v in range(-600, 601, 200):
        y = P(0, v)[1]; d.line([(0, y), (nx, y)], fill=(255, 255, 255), width=1); d.text((2, y + 2), str(v), fill=(255, 255, 0), font=f)
    for r in R['roads']:
        d.line([P(p[0], p[1]) for p in r['pts']], fill=KC[r['kind']], width=2)
    im.save(out); sys.exit()
wd = max(5, round(15 / m))
for r in R['roads']:
    pts = [P(p[0], p[1]) for p in r['pts']]; d.line(pts, fill=(0, 0, 0), width=wd + 4, joint='curve')
for r in R['roads']:
    pts = [P(p[0], p[1]) for p in r['pts']]; d.line(pts, fill=KC[r['kind']], width=wd, joint='curve')
for k, n in R['nodes'].items():
    x, y = P(n[0], n[1]); d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(255, 210, 60), outline=(0, 0, 0), width=2)
f1, f2, f3 = font(26), font(19), font(15, False)
def label(u, v, t, f=f2, fill=(255, 255, 255), anchor='mm'):
    x, y = P(u, v); d.text((x, y), t, font=f, fill=fill, anchor=anchor, stroke_width=3, stroke_fill=(0, 0, 0))
for (u, v, t, f) in R.get('labels', []): label(u, v, t, f1 if f else f2)
# the frame: title, legend, scale, the profile of the outside lap
W, H, top, bot = nx, nz, 70, 250
fr = Image.new('RGB', (W, H + top + bot), (18, 20, 24)); fr.paste(im, (0, top)); d = ImageDraw.Draw(fr)
d.text((16, 18), R.get('title', 'THE MOUNTAIN'), font=font(30), fill=(255, 255, 255))
d.text((W - 16, 24), 'WEST: low, forest      <<      >>      EAST: high, alpine', font=f2, fill=(200, 205, 215), anchor='ra')
x = 16; y = H + top + 14
for k in range(3):
    d.line([(x, y + 10), (x + 46, y + 10)], fill=(0, 0, 0), width=14); d.line([(x, y + 10), (x + 46, y + 10)], fill=KC[k], width=10); d.text((x + 56, y), KN[k], font=f2, fill=(255, 255, 255)); x += 190
d.ellipse([x, y + 3, x + 14, y + 17], fill=(255, 210, 60)); d.text((x + 24, y), 'JUNCTION', font=f2, fill=(255, 255, 255)); x += 190
mile = 1609.34 / m; d.line([(W - 30 - mile, y + 10), (W - 30, y + 10)], fill=(255, 255, 255), width=4); d.text((W - 30 - mile / 2, y + 16), '1 mile', font=f3, fill=(255, 255, 255), anchor='ma')
# races
y += 44; d.text((16, y), 'THE RACES (each also runs the other way: 12 in all)', font=f2, fill=(255, 210, 60)); y += 28
col = 0
for n, L in R['races']:
    d.text((16 + col * 330, y), f'{n}: {L / 1609.34:.1f} mi', font=f3, fill=(235, 238, 245)); col += 1
    if col == 3: col = 0; y += 22
# profile: the heights of each loop's long way round
y0 = H + top + 150; ph = 80; hi = max(p[3] for r in R['roads'] for p in r['pts']); px0 = 1010; pw = W - px0 - 40
d.text((px0, y0 - 44), f'HEIGHT OVER THE LAKE ALONG THE ROADS (top of the pass: {hi * 3.281:.0f} ft)', font=f3, fill=(235, 238, 245))
for r in R['roads']:
    pts = [(px0 + (p[0] + 3072) / 6144 * pw, y0 + ph - p[3] / hi * ph) for p in r['pts']]; d.line(pts, fill=KC[r['kind']] if r['kind'] != 2 else (150, 156, 170), width=2)
d.line([(px0, y0 + ph), (px0 + pw, y0 + ph)], fill=(120, 124, 132), width=1)
fr.save(out)
