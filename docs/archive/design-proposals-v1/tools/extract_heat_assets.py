#!/usr/bin/env python3
"""Extract the graphic assets used by the D proposals from heat-basic-rules-es.pdf.

Usage (needs pymupdf + pillow, e.g. in a throw-away venv, see assets/EXTRACTION.md):
  python3 extract_heat_assets.py /path/to/heat-basic-rules-es.pdf ../assets            # extract assets (add --keep-raw to keep the raw dump in <out>/_all)
  python3 extract_heat_assets.py /path/to/heat-basic-rules-es.pdf /tmp/scan --scan     # contact sheets to find xrefs

The xref numbers and page coordinates below are specific to that exact PDF (15 MB, 8 pages, 595x808 pt).
For another PDF run --scan first and update the tables.
"""
import sys, os, math
import pymupdf
from PIL import Image, ImageDraw, ImageChops

pdf, out = sys.argv[1], sys.argv[2]
scan = "--scan" in sys.argv
doc = pymupdf.open(pdf)

# ---------- 1. every embedded raster image, with its soft mask applied as alpha ----------
def extract_all(dst):
    os.makedirs(dst, exist_ok=True)
    seen = {}
    for pno, page in enumerate(doc):
        for im in page.get_images(full=True):
            xref, smask = im[0], im[1]
            if xref in seen:
                seen[xref]["pages"].add(pno + 1); continue
            pix = pymupdf.Pixmap(doc, xref)
            if pix.colorspace and pix.colorspace.n > 3:
                pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
            if smask:
                pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(doc, smask))
            fn = f"{dst}/x{xref}.png"; pix.save(fn)
            seen[xref] = {"w": pix.width, "h": pix.height, "pages": {pno + 1}, "fn": fn}
    return seen

def contact_sheets(seen, dst, per=36, cols=6, cw=300, ch=190):
    items = sorted([(x, v) for x, v in seen.items() if v["w"] * v["h"] >= 2500], key=lambda t: (min(t[1]["pages"]), t[0]))
    for part in range(0, len(items), per):
        sub = items[part:part + per]; rows = math.ceil(len(sub) / cols)
        sheet = Image.new("RGB", (cols * cw, rows * ch), (200, 120, 200)); dr = ImageDraw.Draw(sheet)
        for k, (x, v) in enumerate(sub):
            im = Image.open(v["fn"]).convert("RGBA"); im.thumbnail((cw - 10, ch - 30))
            bg = Image.new("RGBA", im.size, (170, 170, 170, 255)); bg.alpha_composite(im)
            px, py = (k % cols) * cw + 5, (k // cols) * ch + 5
            sheet.paste(bg.convert("RGB"), (px, py))
            dr.text((px, py + ch - 24), f"x{x} {v['w']}x{v['h']} p{sorted(v['pages'])}", fill=(0, 0, 0))
        sheet.save(f"{dst}/sheet{part // per}.png")

if scan:
    seen = extract_all(out); contact_sheets(seen, out)
    print(f"{len(seen)} images extracted, contact sheets in {out}"); sys.exit(0)

tmp = out + "/_all"; seen = extract_all(tmp)
def src(x): return Image.open(f"{tmp}/x{x}.png")
def save(im, rel):
    os.makedirs(os.path.dirname(f"{out}/{rel}"), exist_ok=True); im.save(f"{out}/{rel}", optimize=True)
def jpg(x, rel, maxw=900, q=82):
    im = src(x).convert("RGB")
    if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(f"{out}/{rel}"), exist_ok=True); im.save(f"{out}/{rel}", quality=q, optimize=True)
def key(im, col, lo, hi):
    """Colour-key: pixels within `lo` (sum of |dRGB|) of col become transparent, up to `hi` fade in."""
    im = im.convert("RGBA"); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]; d = abs(r - col[0]) + abs(g - col[1]) + abs(b - col[2])
            if d <= lo: px[x, y] = (r, g, b, 0)
            elif d < hi: px[x, y] = (r, g, b, int(a * (d - lo) / (hi - lo)))
    return im

# ---------- 2. raster assets: plain copies (xref -> name) ----------
for x, n in [(4094, "bars/tyre-bar-1.png"), (4110, "bars/tyre-bar-2.png")]:   # tyre-track heading bars, 1059x71, no soft mask
    im = src(x).convert("RGBA"); px = im.load()
    for y in range(im.height):                       # white speckle = holes: make it transparent
        for xx in range(im.width):
            r, g, b, a = px[xx, y]; m = min(r, g, b)
            if m >= 235: px[xx, y] = (r, g, b, 0)
            elif m > 150: px[xx, y] = (r, g, b, int(255 * (235 - m) / 85))
    save(im, n)
for x, n in [(285, "page-cream-1"), (3995, "page-cream-2"), (2437, "page-cream-3"), (1787, "panel-teal")]: jpg(x, f"paper/{n}.jpg")
for x, n in [(4344, "note-wide-1"), (166, "note-wide-2"), (3374, "note-mid"), (3897, "note-box"), (3992, "note-square"), (3407, "note-tall")]: jpg(x, f"notes/{n}.jpg", maxw=700)
for x, n in [(4323, "tape-long-1"), (4362, "tape-long-2"), (4404, "tape-vert-1"), (4424, "tape-vert-2"), (247, "tape-short"), (2480, "tape-short-2"),
             (2812, "tape-wide"), (2814, "tape-tall"), (3945, "tape-double"), (3987, "tape-wide-2"), (3223, "tape-small")]: save(src(x), f"tape/{n}.png")
for x, n in [(2806, "gear-shift"), (2820, "gear-equals-flag"), (3414, "card-to-car"), (3436, "adrenaline"), (3456, "heat-stress"), (3612, "discard"),
             (3616, "hand-card"), (3620, "table"), (3624, "speed-compare"), (3444, "speedometer"), (3608, "no-trash")]: save(src(x), f"icons/icon-{n}.png")

# ---------- 3. vector pieces (page badge, torn separator, coins, flames, frames, bullet, ring) ----------
# Images are redacted out of a copy of the PDF, so only vector art stays. Then clip regions of the stripped pages are rendered with alpha.
for p in doc:
    p.add_redact_annot(p.rect)
    p.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_REMOVE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE, text=pymupdf.PDF_REDACT_TEXT_REMOVE)
stripped = out + "/_stripped.pdf"; doc.save(stripped); sd = pymupdf.open(stripped)
def crop(page, rect, rel, dpi=220):
    os.makedirs(os.path.dirname(f"{out}/{rel}"), exist_ok=True)
    sd[page - 1].get_pixmap(dpi=dpi, clip=pymupdf.Rect(*rect), alpha=True).save(f"{out}/{rel}")
D = "decor/"
crop(2, (255, 762, 322, 806), D + "page-badge-flame.png")          # page-number flame badge (number text is removed on purpose)
crop(3, (0, 190, 595, 236), D + "separator-torn-flame.png", 200)    # torn orange/yellow brush band
crop(3, (176, 218, 222, 256), D + "flames-left.png"); crop(3, (378, 218, 424, 256), D + "flames-right.png")
crop(2, (46, 28, 552, 236), D + "note-frame-wide.png"); crop(5, (300, 48, 572, 214), D + "note-frame-small.png")
crop(2, (40, 388, 58, 404), D + "bullet-wheel.png", 400); crop(4, (211, 383, 295, 467), D + "icon-ring-dark.png")
for n, (tx, ty) in {1: (1195, 508), 2: (1109, 433), 3: (1168, 574), 4: (1115, 642), 5: (1273, 643), 6: (1227, 643), 7: (1356, 626), 8: (1294, 433)}.items():
    cx, cy = (tx - 993) * 1.2, ty * 1.2          # (tx, ty) = position on the 60-dpi overview of page 3, tile x-offset 993
    sd[2].get_pixmap(dpi=260, clip=pymupdf.Rect(cx - 17, cy - 17, cx + 17, cy + 17), alpha=True).save(f"{out}/_coin.png")
    im = Image.open(f"{out}/_coin.png").convert("RGBA"); m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).ellipse((20, 13, 100, 107), fill=255); im.putalpha(m)   # ellipse mask removes neighbouring artwork
    save(im.crop((14, 8, 106, 112)), f"{D}step-{n}.png")

# ---------- 4. clean-up: the crops include the cream page colour behind them; key it out ----------
for f in ("page-badge-flame", "bullet-wheel"):
    im = Image.open(f"{out}/{D}{f}.png"); save(key(im, im.convert("RGB").getpixel((1, 1)), 14, 60), f"{D}{f}.png")
im = Image.open(f"{out}/{D}icon-ring-dark.png"); save(key(im, im.convert("RGB").getpixel((1, 1)), 18, 50), D + "icon-ring-dark.png")
for f, c in (("flames-left", (30, 48, 107)), ("flames-right", (24, 55, 112))): save(key(Image.open(f"{out}/{D}{f}.png"), c, 40, 110), f"{D}{f}.png")
sep = Image.open(f"{out}/{D}separator-torn-flame.png"); sep = sep.crop((0, 0, sep.width, 96))   # below 96 px the "Preparacion" title bleeds in
save(key(sep, sep.convert("RGB").getpixel((5, 3)), 16, 60), D + "separator-torn-flame.png")

for tmpf in (stripped, out + "/_coin.png"): os.remove(tmpf)
import shutil
if "--keep-raw" not in sys.argv: shutil.rmtree(tmp)      # raw dump of every embedded image (~140 files); keep with --keep-raw
print("done ->", out)
