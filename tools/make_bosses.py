#!/usr/bin/env python3
"""Pre-make 50 boss illustrations from the 50 mob sprites.

Each boss gets: a hue shift, a dark aura ring with spikes, a crown of
horns above the head, glowing eyes band and a ground shadow. Output is
assets/bosses/boss01.webp .. boss50.webp (transparent). Bosses beyond 50
reuse these with a canvas hue-rotate in game.js.
"""
import colorsys
import math
import os

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..')
MOBS = os.path.join(ROOT, 'assets', 'mobs')
OUT = os.path.join(ROOT, 'assets', 'bosses')
os.makedirs(OUT, exist_ok=True)

# Boss order: weakest-looking first, elites/boss last-ish. Deterministic.
ORDER = [
    'sproutling', 'goblin', 'moth', 'windsparrow', 'pondspirit',
    'shadowimp', 'dewfox', 'lanternmoth', 'goldbeetle', 'thornrat',
    'mudfrog', 'toad', 'sporebat', 'gloomshroom', 'mushroom',
    'rainspirit', 'rootserpent', 'mistdeer', 'graveowl', 'barkbeetle',
    'mossgolem', 'turtle', 'wolf', 'emberimp', 'cindertoad',
    'bloodvine', 'ashwolf', 'nightpanther', 'plaguemoth', 'moonrabbit',
    'stormhawk', 'inkserpent', 'frostmoth', 'ironboar', 'stonecrab',
    'sentinel', 'fox', 'bogwitch', 'swampking', 'bellwraith',
    'crystalstag', 'obsidianturtle', 'bonebell', 'rootknight', 'voidfox',
    'thornqueen', 'soulharvester', 'ancienttreant', 'elderroot', 'boss',
]
assert len(ORDER) == 50, len(ORDER)


def hue_shift(img, deg):
    if deg % 360 == 0:
        return img
    alpha = img.split()[3]
    hsv = img.convert('RGB').convert('HSV')
    h, sat, v = hsv.split()
    shift = int(deg / 360 * 255)
    h = h.point(lambda p: (p + shift) % 256)
    sat = sat.point(lambda p: min(255, int(p * 1.12)))
    out = Image.merge('HSV', (h, sat, v)).convert('RGB').convert('RGBA')
    out.putalpha(alpha)
    return out


def make_boss(idx, kind):
    src = Image.open(os.path.join(MOBS, kind + '.png')).convert('RGBA')
    # Trim transparent borders so the crown sits on the actual head.
    bbox = src.getbbox()
    if bbox:
        src = src.crop(bbox)
    src = hue_shift(src, (idx * 37) % 360)
    # Slightly darken + saturate for a boss feel.
    dark = Image.new('RGBA', src.size, (18, 6, 28, 0))
    src = Image.alpha_composite(src, Image.merge('RGBA', (
        dark.split()[0], dark.split()[1], dark.split()[2],
        src.split()[3].point(lambda a: int(a * 0.18)))))

    pad_x, pad_top, pad_bot = 70, 110, 40
    W = src.width + pad_x * 2
    H = src.height + pad_top + pad_bot
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas, 'RGBA')
    cx, cy = W // 2, pad_top + src.height // 2
    aura_r = max(src.width, src.height) * 0.62
    hue = (idx * 37) % 360
    ar, ag, ab = [int(c * 255) for c in colorsys.hsv_to_rgb(hue / 360, 0.75, 0.95)]

    # Aura glow + spiked ring behind the body.
    glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([cx - aura_r, cy - aura_r, cx + aura_r, cy + aura_r],
               fill=(ar, ag, ab, 34))
    glow = glow.filter(ImageFilter.GaussianBlur(28))
    canvas.alpha_composite(glow)
    draw = ImageDraw.Draw(canvas, 'RGBA')
    spikes = 14
    for i in range(spikes):
        ang = i / spikes * math.tau + idx * 0.13
        x1 = cx + math.cos(ang) * aura_r * 0.92
        y1 = cy + math.sin(ang) * aura_r * 0.92
        x2 = cx + math.cos(ang) * aura_r * 1.08
        y2 = cy + math.sin(ang) * aura_r * 1.08
        draw.line([x1, y1, x2, y2], fill=(ar, ag, ab, 200), width=4)
    draw.ellipse([cx - aura_r, cy - aura_r, cx + aura_r, cy + aura_r],
                 outline=(ar, ag, ab, 130), width=3)
    # Ground shadow.
    draw.ellipse([cx - src.width * 0.42, H - pad_bot - 14,
                  cx + src.width * 0.42, H - pad_bot + 16],
                 fill=(0, 0, 0, 110))

    canvas.alpha_composite(src, (pad_x, pad_top))

    # Crown of horns above the head.
    draw = ImageDraw.Draw(canvas, 'RGBA')
    head_y = pad_top + 6
    crown_w = min(src.width * 0.42, 160)
    points = []
    teeth = 5
    for i in range(teeth * 2 + 1):
        x = cx - crown_w / 2 + crown_w * i / (teeth * 2)
        y = head_y - (54 if i % 2 == 0 else 14)
        points.append((x, y))
    points += [(cx + crown_w / 2, head_y + 22), (cx - crown_w / 2, head_y + 22)]
    draw.polygon(points, fill=(38, 22, 54, 255), outline=(ar, ag, ab, 255), width=4)
    for i in range(teeth):
        x = cx - crown_w / 2 + crown_w * (i * 2) / (teeth * 2)
        draw.ellipse([x - 7, head_y - 62, x + 7, head_y - 48],
                     fill=(255, 214, 90, 255), outline=(120, 70, 10, 255), width=2)
    # Gem in the crown centre.
    draw.polygon([(cx, head_y - 34), (cx + 13, head_y - 12),
                  (cx, head_y + 10), (cx - 13, head_y - 12)],
                 fill=(ar, ag, ab, 255), outline=(255, 255, 255, 220), width=2)

    out = os.path.join(OUT, 'boss%02d.webp' % (idx + 1))
    canvas.thumbnail((420, 420), Image.LANCZOS)
    canvas.save(out, quality=84, method=4)
    return out


if __name__ == '__main__':
    for i, kind in enumerate(ORDER):
        print(make_boss(i, kind))
