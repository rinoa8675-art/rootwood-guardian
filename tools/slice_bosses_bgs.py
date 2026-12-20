#!/usr/bin/env python3
"""Slice dedicated background sheets (3 stacked 16:9 panels each x3 = 9)
and boss sheets (5x5 chroma-green grid x2 = 50) into game assets.

Usage:
  slice_bosses_bgs.py bg <sheet1> <sheet2> <sheet3>
  slice_bosses_bgs.py boss <sheetA_1-25> <sheetB_26-50>
Outputs:
  assets/bg_stage1..9.webp (1024x576)
  assets/bosses/boss01..50.webp (transparent, max 512px)
Contact sheets for QA: /tmp/rootwood-bg-contact.png, /tmp/rootwood-boss-contact.png
"""
import os, sys
from PIL import Image
import numpy as np
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(__file__), '..')
ASSETS = os.path.join(ROOT, 'assets')

def slice_bg(sheets):
    os.makedirs(ASSETS, exist_ok=True)
    made = []
    for si, path in enumerate(sheets):
        sheet = Image.open(path).convert('RGB')
        W, H = sheet.size
        ph = H // 3
        print(f'bg sheet{si+1}: {path} {W}x{H} panel {W}x{ph}')
        for i in range(3):
            panel = sheet.crop((0, i * ph + 6, W, (i + 1) * ph - 6))  # shave seam bleed
            # center-crop to 16:9, trim a few px at panel seams
            pw, pph = panel.size
            target_h = int(pw * 9 / 16)
            if target_h <= pph:
                top = (pph - target_h) // 2
                panel = panel.crop((0, top, pw, top + target_h))
            else:
                target_w = int(pph * 16 / 9)
                left = (pw - target_w) // 2
                panel = panel.crop((left, 0, left + target_w, pph))
            panel = panel.resize((1024, 576), Image.LANCZOS)
            n = si * 3 + i + 1
            out = os.path.join(ASSETS, f'bg_stage{n}.webp')
            panel.save(out, quality=86, method=6)
            made.append(out)
            print(f'  bg_stage{n}.webp {panel.size} {os.path.getsize(out)//1024}KB')
    # contact sheet
    cols, cw, ch = 3, 512, 288
    contact = Image.new('RGB', (cols * cw, 3 * ch), (20, 20, 20))
    for i, p in enumerate(made):
        im = Image.open(p).resize((cw, ch), Image.LANCZOS)
        contact.paste(im, ((i % cols) * cw, (i // cols) * ch))
    contact.save('/tmp/rootwood-bg-contact.png')
    print('contact /tmp/rootwood-bg-contact.png')
    return made

def chroma_key(img):
    """Vectorized green-screen removal with soft edge + despill."""
    arr = np.array(img.convert('RGB')).astype(np.int16)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    dom = g - np.maximum(r, b)
    alpha = np.where((g > 70) & (dom > 28),
                     np.clip(255 * (1 - (dom - 28) / 90.0), 0, 255), 255)
    alpha = np.where(alpha < 8, 0, alpha).astype(np.uint8)
    out = np.zeros((*arr.shape[:2], 4), np.uint8)
    out[:, :, 0] = np.clip(r, 0, 255)
    out[:, :, 1] = np.minimum(g, np.maximum(r, b) + 18)
    out[:, :, 2] = np.clip(b, 0, 255)
    out[:, :, 3] = alpha
    out[alpha == 0] = 0
    return Image.fromarray(out)

def slice_boss(sheets):
    outdir = os.path.join(ASSETS, 'bosses')
    os.makedirs(outdir, exist_ok=True)
    made = []
    for si, path in enumerate(sheets):
        sheet = Image.open(path)
        W, H = sheet.size
        cw, ch = W // 5, H // 5
        print(f'boss sheet{si+1}: {path} {W}x{H} cell {cw}x{ch}')
        for i in range(25):
            cx, cy = (i % 5) * cw, (i // 5) * ch
            cell = chroma_key(sheet.crop((cx, cy, cx + cw, cy + ch)))
            arr = np.array(cell)
            lab, ncomp = ndimage.label(arr[:, :, 3] > 20)
            if ncomp > 1:
                sizes = ndimage.sum(arr[:, :, 3] > 20, lab, range(1, ncomp + 1))
                keep = np.zeros(ncomp + 1, bool)
                keep[1:] = sizes >= max(250, sizes.max() * 0.015)
                # drop small fragments touching left/right cell edge (neighbor bleed)
                edge = set(np.unique(lab[:, 0])) | set(np.unique(lab[:, -1]))
                for c in edge:
                    if c and sizes[c - 1] < sizes.max() * 0.10:
                        keep[c] = False
                arr[~keep[lab]] = 0
                cell = Image.fromarray(arr)
            bbox = cell.getchannel('A').getbbox()
            no = si * 25 + i + 1
            if not bbox:
                print(f'  EMPTY boss{no:02d}')
                continue
            pad = 10
            bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad),
                    min(cell.width, bbox[2] + pad), min(cell.height, bbox[3] + pad))
            spr = cell.crop(bbox)
            spr.thumbnail((512, 512), Image.LANCZOS)
            out = os.path.join(outdir, f'boss{no:02d}.webp')
            spr.save(out, quality=90, method=6)
            made.append(out)
            print(f'  boss{no:02d}.webp {spr.size} {os.path.getsize(out)//1024}KB')
    cols, cell = 10, 200
    rows = (len(made) + cols - 1) // cols
    contact = Image.new('RGBA', (cols * cell, rows * cell), (38, 44, 40, 255))
    for i, p in enumerate(made):
        im = Image.open(p)
        im.thumbnail((cell - 12, cell - 12), Image.LANCZOS)
        contact.alpha_composite(im, ((i % cols) * cell + (cell - im.width) // 2,
                                     (i // cols) * cell + (cell - im.height) // 2))
    contact.save('/tmp/rootwood-boss-contact.png')
    print('contact /tmp/rootwood-boss-contact.png')
    return made

if __name__ == '__main__':
    mode, sheets = sys.argv[1], sys.argv[2:]
    if mode == 'bg':
        assert len(sheets) == 3, 'need 3 bg sheets'
        print('made', len(slice_bg(sheets)), '/9')
    elif mode == 'boss':
        assert len(sheets) == 2, 'need 2 boss sheets'
        print('made', len(slice_boss(sheets)), '/50')
    else:
        sys.exit('mode must be bg or boss')
