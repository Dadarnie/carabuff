# Dark brushed-metal panel for the Unity nav bar: diagonal grooves (like the owner's reference),
# on a solid base; Unity adds the drop shadow under the bar.
from PIL import Image, ImageDraw, ImageFilter
import sys
W, H, FADE, STEP = 1080, 240, 26, 18   # finer, denser grooves
out = sys.argv[1] if len(sys.argv) > 1 else 'nav_metal.png'
base = Image.new('RGB', (W, H))
d = ImageDraw.Draw(base)
for y in range(H):                      # solid metal base (owner: no vertical gradient)
    d.line([(0, y), (W, y)], fill=(30, 33, 40))
lines = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lines)
for x in range(-H, W + H, STEP):        # 45-degree grooves: dark groove + faint highlight just above it
    ld.line([(x, H), (x + H, 0)], fill=(0, 0, 0, 110), width=3)
    ld.line([(x + 3, H), (x + 3 + H, 0)], fill=(255, 255, 255, 18), width=1)
lines = lines.filter(ImageFilter.GaussianBlur(0.6))
img = Image.alpha_composite(base.convert('RGBA'), lines)
a = Image.new('L', (W, H), 255); ad = ImageDraw.Draw(a)
# fully opaque: the bar is a solid raised slab, its shadow is drawn in Unity
img.putalpha(a); img.save(out)
