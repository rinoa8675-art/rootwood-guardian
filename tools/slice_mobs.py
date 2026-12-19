#!/usr/bin/env python3
"""Slice 4 chroma-green 4x4 sprite sheets into 50 transparent mob PNGs."""
import glob, os, re, sys
from PIL import Image
import numpy as np
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(__file__), '..')
KINDS = ['goblin','moth','toad','wolf','mushroom','turtle','sentinel','fox','boss','sproutling','dewfox','barkbeetle','lanternmoth','mudfrog','thornrat','mossgolem','rainspirit','rootserpent','stonecrab','mistdeer','sporebat','emberimp','bogwitch','ironboar','graveowl','bloodvine','ashwolf','bellwraith','swampking','moonrabbit','crystalstag','nightpanther','plaguemoth','rootknight','inkserpent','frostmoth','obsidianturtle','soulharvester','thornqueen','voidfox','ancienttreant','shadowimp','goldbeetle','windsparrow','pondspirit','cindertoad','gloomshroom','stormhawk','bonebell','elderroot']
GROUPS = [KINDS[0:13], KINDS[13:26], KINDS[26:39], KINDS[39:50]]

def find_sheet(n):
    pats = [f'{ROOT}/assets/sheets/sheet{n}.*', f'{ROOT}/assets/sheets/*sheet{n}*.*']
    for p in pats:
        hits = [h for h in sorted(glob.glob(p)) if h.lower().endswith(('.png','.webp','.jpg','.jpeg'))]
        if hits: return hits[0]
    return None

def chroma_key(img):
    img = img.convert('RGBA')
    px = img.load(); w,h = img.size
    for y in range(h):
        for x in range(w):
            r,g,b,a = px[x,y]
            # green dominance -> transparent, with soft edge + despill
            dom = g - max(r,b)
            if g > 70 and dom > 28:
                alpha = max(0, min(255, int(255 * (1 - (dom-28)/90))))
                if alpha < 8:
                    px[x,y] = (0,0,0,0)
                else:
                    px[x,y] = (r, min(g, max(r,b)+18), b, alpha)
    return img

def main():
    out = os.path.join(ROOT,'assets','mobs'); os.makedirs(out, exist_ok=True)
    made=[]
    for n,group in enumerate(GROUPS,1):
        path = find_sheet(n)
        if not path:
            print(f'MISSING sheet{n}'); continue
        sheet = Image.open(path); W,H = sheet.size
        cw,ch = W//4, H//4
        print(f'sheet{n}: {path} {W}x{H} cell {cw}x{ch}')
        for i,kind in enumerate(group):
            cx,cy = (i%4)*cw, (i//4)*ch
            cell = sheet.crop((cx,cy,cx+cw,cy+ch))
            cell = chroma_key(cell)
            # drop tiny neighbor-cell fragments, keep main body + real accessories
            arr = np.array(cell)
            lab, n = ndimage.label(arr[:,:,3] > 20)
            if n > 1:
                sizes = ndimage.sum(arr[:,:,3] > 20, lab, range(1, n+1))
                keep = np.zeros(n+1, bool); keep[1:] = sizes >= max(250, sizes.max()*0.015)
                arr[~keep[lab]] = 0
                cell = Image.fromarray(arr)
            bbox = cell.getchannel('A').getbbox()
            if not bbox:
                print(f'  EMPTY {kind}'); continue
            pad=10
            bbox=(max(0,bbox[0]-pad),max(0,bbox[1]-pad),min(cell.width,bbox[2]+pad),min(cell.height,bbox[3]+pad))
            spr = cell.crop(bbox)
            spr.thumbnail((512,512), Image.LANCZOS)
            spr.save(os.path.join(out,f'{kind}.png'), optimize=True)
            made.append(kind); print(f'  {kind}: {spr.size}')
    print(f'made {len(made)}/50')
    # contact sheet for visual QA
    cols,cell=10,180
    rows=(len(KINDS)+cols-1)//cols
    contact=Image.new('RGBA',(cols*cell,rows*cell),(38,44,40,255))
    for i,kind in enumerate(KINDS):
        p=os.path.join(out,f'{kind}.png')
        if not os.path.exists(p): continue
        im=Image.open(p); im.thumbnail((cell-12,cell-12),Image.LANCZOS)
        contact.alpha_composite(im,((i%cols)*cell+(cell-im.width)//2,(i//cols)*cell+(cell-im.height)//2))
    contact.save('/tmp/rootwood-mobs-contact.png')
    print('contact /tmp/rootwood-mobs-contact.png')

if __name__=='__main__': main()
