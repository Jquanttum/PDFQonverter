"""Draws the app icons (a blue rounded square with a white Q).   python3 tools/make_icons.py"""
import os
from PIL import Image, ImageDraw, ImageFont
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons')
FONT = next(p for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'C:/Windows/Fonts/arialbd.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf'] if os.path.exists(p))
def icon(size, maskable=False):
    s = size * 4
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if maskable: d.rectangle([0, 0, s, s], fill='#0f6cbd')              # full bleed: the phone crops it to a circle or squircle
    else: d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill='#0f6cbd')
    f = ImageFont.truetype(FONT, int(s * (0.46 if maskable else 0.58)))
    d.text((s / 2, s / 2), 'Q', font=f, fill='white', anchor='mm')
    return im.resize((size, size), Image.LANCZOS)
for name, size, mk in [('icon-192.png', 192, False), ('icon-512.png', 512, False), ('icon-maskable-512.png', 512, True), ('apple-touch-icon.png', 180, True)]:
    icon(size, mk).save(os.path.join(OUT, name))
print('icons written')
