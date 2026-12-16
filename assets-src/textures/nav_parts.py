# Tile parts for the Unity nav bar: a plain dark bolt head and a soft shadow that sits under each tile.
from PIL import Image, ImageDraw, ImageFilter
import sys
out = sys.argv[1]
# Bolt: 64 px neutral grey dome, no slot. Unity tints it per tile (lighter than a dark tile, deeper than a lime one).
S = 64; img = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
for i in range(28, 0, -1):
    t = i / 28; c = int(170 + 85 * (1 - t)); off = int((1 - t) * -4)
    d.ellipse((32 - i + off, 32 - i + off, 32 + i + off, 32 + i + off), fill=(c, c, c, 255))
d.ellipse((4, 4, S - 4, S - 4), outline=(110, 110, 110, 255), width=3)
img.save(out + '/nav_screw.png')
# Tile shadow: blurred black rounded rect, used behind a tile and nudged down.
W, H, P = 256, 256, 40; sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
sd.rounded_rectangle((P, P, W - P, H - P), 46, fill=(0, 0, 0, 210))
sh.filter(ImageFilter.GaussianBlur(16)).save(out + '/nav_tileshadow.png')
# Glow halo behind the Check-in coin: soft lime radial falloff.
G = 256; gl = Image.new('RGBA', (G, G), (0, 0, 0, 0)); gp = gl.load()
for y in range(G):
    for x in range(G):
        r = ((x - G / 2) ** 2 + (y - G / 2) ** 2) ** 0.5 / (G / 2)
        if r < 1: a = (1 - r) ** 2.6; gp[x, y] = (200, 255, 0, int(150 * a))  # tighter and fainter so it doesn't wash over the cross
gl.save(out + '/nav_glow.png')
