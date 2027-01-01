# How the assets were extracted (repeat guide for an agent)

Source: `heat-basic-rules-es.pdf` (Days of Wonder / Sidekick Studio, 8 pages, 595x808 pt, ~15 MB). Not in the repo; ask the user for the path (it lived in `~/Documents/personal/boardgames/HEAT/`). Assets are copyrighted: local design reference only (see `README.md`).

## Tools
- No `pdfimages`, `mutool` or Pillow on the machine by default. Use a throw-away venv (never install globally):
  ```bash
  python3 -m venv /tmp/venv && /tmp/venv/bin/pip install -q pymupdf pillow
  ```
- One script does everything: `tools/extract_heat_assets.py`.
  ```bash
  /tmp/venv/bin/python docs/design-proposals/tools/extract_heat_assets.py  /path/to/heat-basic-rules-es.pdf  docs/design-proposals/assets
  ```
  Add `--scan` (and a scratch output dir) to only dump every embedded image plus contact sheets, to find new xrefs.

## What the PDF contains and how each asset is obtained
1. **Raster assets are embedded images** (`page.get_images(full=True)` -> xref). Images with a soft mask must be recombined: `Pixmap(doc, xref)` + `Pixmap(pix, Pixmap(doc, smask))` gives RGBA. The same xref is reused on many pages: dedupe by xref.
   - Heading bars: xref 4094 and 4110 (1059x71, tyre tracks, blue and navy). They have no mask; the white speckle at the right is meant to show the paper, so white is converted to alpha.
   - Page paper (1196x1621 cream scans), teal panel (x1787), worn note papers, tape strips (with masks), round icons.
   - To find new ones: run with `--scan`, open the `sheet*.png` contact sheets (label = xref, size, pages).
2. **Vector art has no image to extract** (page-number flame badge, torn orange band, numbered gold coins, flames, note frames, steering-wheel bullet). Method: copy the PDF in memory, redact all images and text (`apply_redactions(images=PDF_REDACT_IMAGE_REMOVE, text=PDF_REDACT_TEXT_REMOVE)`), then render clip rectangles of the stripped pages with `get_pixmap(clip=..., alpha=True, dpi=200-400)`. The stripped pages still contain a cream page fill and neighbouring shapes, so:
   - key the cream/navy background colour to transparent (`key()` in the script, sum-of-RGB-distance with a soft ramp),
   - or mask with an ellipse (coins),
   - or crop away unwanted parts (separator: first 96 px only, below that the "Preparacion" title bleeds in).
   - Coordinates are in PDF points. Locate things by rendering the stripped pages at 60 dpi in an overview (px * 72/dpi = pt), or with `page.get_drawings()` bounding boxes (e.g. the separator band is a drawing at y 188-231 on page 3).
3. **Fonts and colours** (not images): heading font is **Russo One** (embedded `RussoOne-Regular`, drawn oblique); sub-headings Rubik Bold Italic; body Asap Condensed / Barlow Condensed; handwriting Permanent Marker. Title text is two layers: a stroked copy (outline) under a gradient-filled copy. Read the outline colour with `page.get_texttrace()` (entries with `type == 1` are strokes: `color` and `linewidth`):
   | Book / bar | Outline | Line width |
   |---|---|---|
   | Basic rules (navy bar) | `#000000` | 4-6 pt |
   | Tunnel Vision (green) | `#0F7838` | 4 pt |
   | Heavy Rain (blue) | `#004563` | 6 pt |
   | Unstable Terrain (orange) | `#670000` | 4 pt |
   | Championship (red) | dark maroon, plain white fill | 4 pt |
   The rule: outline = dark shade of the bar hue (black on navy); gradient fill red -> orange -> yellow -> white along the text, except white fill on the red bar. Left tab: vertical white -> yellow -> orange -> red, inset ~16% of the bar height from the left edge, ~11% wide; solid yellow on the red bar. (Measured on a zoomed crop of the printed bar.)

## Where they are used
`docs/design-proposals/base.css`, section "D kit" (`.d-bar`, `.d-page`, `.d-note`, `.d-sep`, `.d-coin`, `.d-pagebadge`, theme classes `dt-blue|dt-sky|dt-orange|dt-steel`). Theme hues are made from the blue bar with `filter: hue-rotate()`; there is no green theme on purpose.

## Gotchas
- `fitz` import is deprecated: use `import pymupdf`.
- Do not trust the first page-coordinate guess: render an overview of the stripped pages and look before cropping.
- Keep sizes down: papers are re-encoded to JPEG (<= 900 px wide), the whole folder is ~1.6 MB.
