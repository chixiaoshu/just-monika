"""Turn AI-generated images in assets/generated/ into layers the film can use.

    python3 scripts/prepare_generated.py        (or: npm run gen)

Inputs (any of .png / .jpg / .jpeg / .webp, see docs/image-generation.md):
  line_monika, line_monika_creepy, line_monika_closed,
  line_sayori, line_yuri, line_natsuki          -> line art with spot colour on WHITE
  chibi_sayori, chibi_yuri, chibi_natsuki       -> full-colour chibi on green / white / transparent
  tile_miku, tile_kafka, tile_perlica           -> full-colour upper body on green / white / transparent

Outputs in public/img/gen/ and src/generated-manifest.json. Every image you
add replaces its code-drawn counterpart; anything missing keeps the code art.
"""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "generated"
OUT = ROOT / "public" / "img" / "gen"
MANIFEST = ROOT / "src" / "generated-manifest.json"

LINE_KEYS = ["line_monika", "line_monika_creepy", "line_monika_closed", "line_sayori", "line_yuri", "line_natsuki"]
CHIBI_KEYS = ["chibi_sayori", "chibi_yuri", "chibi_natsuki"]
TILE_KEYS = ["tile_miku", "tile_kafka", "tile_perlica"]

LINE_SIZE = (1200, 1600)  # 3:4, same framing as the code line art
CHIBI_SIZE = (960, 1360)
TILE_SIZE = (800, 960)


def find(key: str) -> Path | None:
    for ext in (".png", ".jpg", ".jpeg", ".webp", ".PNG", ".JPG", ".JPEG", ".WEBP"):
        p = SRC / f"{key}{ext}"
        if p.exists():
            return p
    return None


def fit(im: Image.Image, size: tuple[int, int], bg, anchor: str = "center") -> Image.Image:
    """Scale to fit inside `size`, pad with bg. anchor: center | bottom | top."""
    w, h = size
    s = min(w / im.width, h / im.height)
    nw, nh = max(1, round(im.width * s)), max(1, round(im.height * s))
    im = im.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new(im.mode, size, bg)
    x = (w - nw) // 2
    y = {"center": (h - nh) // 2, "bottom": h - nh, "top": 0}[anchor]
    canvas.paste(im, (x, y))
    return canvas


def flood_background(binary_open: Image.Image) -> Image.Image:
    """binary_open: L image, 255 = passable (not a line), 0 = wall.
    Returns L mask, 255 where the pixel is background connected to the border."""
    work = binary_open.copy()
    w, h = work.size
    seeds = [(x, 0) for x in range(0, w, 16)] + [(x, h - 1) for x in range(0, w, 16)]
    seeds += [(0, y) for y in range(0, h, 16)] + [(w - 1, y) for y in range(0, h, 16)]
    for s in seeds:
        if work.getpixel(s) == 255:
            ImageDraw.floodfill(work, s, 128)
    return work.point(lambda v: 255 if v == 128 else 0)


# ------------------------------------------------------------------ line art
def process_line(key: str, path: Path) -> list[str]:
    im = Image.open(path).convert("RGBA")
    flat = Image.new("RGB", im.size, (255, 255, 255))
    flat.paste(im, mask=im.split()[3])
    flat = fit(flat, LINE_SIZE, (255, 255, 255), "bottom")

    hsv = flat.convert("HSV")
    _, s, v = hsv.split()
    lum = flat.convert("L")

    # ink: dark and unsaturated; soft edge from luminance
    ink = Image.eval(lum, lambda x: max(0, min(255, int((200 - x) * 255 / 140))))
    unsat = Image.eval(s, lambda x: 255 if x < 90 else max(0, 255 - (x - 90) * 4))
    ink = ImageChops.multiply(ink, unsat)

    # spot colour: clearly saturated pixels that are not too dark
    spot_a = ImageChops.multiply(
        Image.eval(s, lambda x: max(0, min(255, (x - 60) * 4))),
        Image.eval(v, lambda x: 255 if x > 70 else 0),
    ).filter(ImageFilter.GaussianBlur(0.6))

    # silhouette fill: everything not reachable from the border without crossing a line
    walls = ink.point(lambda x: 0 if x > 90 else 255).filter(ImageFilter.MinFilter(5))
    bg = flood_background(walls)
    fill = ImageChops.invert(bg).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1))

    black = Image.new("RGB", LINE_SIZE, (0, 0, 0))
    line_png = black.copy()
    line_png.putalpha(ink)
    spot_png = flat.copy()
    spot_png.putalpha(spot_a)
    white = Image.new("RGB", LINE_SIZE, (255, 255, 255))
    fill_png = white.copy()
    fill_png.putalpha(fill)

    name = key[len("line_") :]
    outs = {f"line_{name}": line_png, f"spot_{name}": spot_png, f"fill_{name}": fill_png}
    for k, img in outs.items():
        img.save(OUT / f"{k}.png", optimize=True)
        print("  wrote", f"public/img/gen/{k}.png")
    return list(outs)


# --------------------------------------------------------- colour cut-outs
def key_out(im: Image.Image) -> Image.Image:
    """Return RGBA with the background removed (alpha / green screen / white)."""
    im = im.convert("RGBA")
    a = im.split()[3]
    if a.getextrema()[0] < 250:
        return im  # already transparent
    rgb = im.convert("RGB")
    w, h = rgb.size
    corners = [rgb.getpixel(p) for p in [(2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)]]
    greenish = sum(1 for (r, g, b) in corners if g > r + 50 and g > b + 50) >= 3
    if greenish:
        r, g, b = rgb.split()
        dom = ImageChops.subtract(g, ImageChops.lighter(r, b))  # how much greener than the rest
        alpha = Image.eval(dom, lambda x: max(0, min(255, 255 - (x - 30) * 4)))
        # despill: cap green at max(r, b)
        g2 = ImageChops.darker(g, ImageChops.lighter(r, b).point(lambda x: min(255, x + 12)))
        out = Image.merge("RGBA", (r, g2, b, alpha))
        return out
    # near-white background connected to the border
    lum = rgb.convert("L")
    passable = lum.point(lambda x: 255 if x > 238 else 0)
    bg = flood_background(passable).filter(ImageFilter.MaxFilter(3))
    alpha = ImageChops.invert(bg).filter(ImageFilter.GaussianBlur(0.8))
    out = rgb.copy()
    out.putalpha(alpha)
    return out


def trim(im: Image.Image) -> Image.Image:
    bbox = im.split()[3].point(lambda x: 255 if x > 20 else 0).getbbox()
    return im.crop(bbox) if bbox else im


def process_cutout(key: str, path: Path, size: tuple[int, int], anchor: str) -> list[str]:
    im = trim(key_out(Image.open(path)))
    im = fit(im, size, (0, 0, 0, 0), anchor)
    im.save(OUT / f"{key}.png", optimize=True)
    print("  wrote", f"public/img/gen/{key}.png")
    return [key]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    SRC.mkdir(parents=True, exist_ok=True)
    available: list[str] = []
    for key in LINE_KEYS:
        p = find(key)
        if p:
            print(f"{key}: {p.name}")
            available += process_line(key, p)
    for key in CHIBI_KEYS:
        p = find(key)
        if p:
            print(f"{key}: {p.name}")
            available += process_cutout(key, p, CHIBI_SIZE, "bottom")
    for key in TILE_KEYS:
        p = find(key)
        if p:
            print(f"{key}: {p.name}")
            available += process_cutout(key, p, TILE_SIZE, "top")
    # drop stale outputs whose source was removed
    for f in OUT.glob("*.png"):
        if f.stem not in available:
            f.unlink()
    MANIFEST.write_text(json.dumps({k: True for k in sorted(available)}, indent=2) + "\n", encoding="utf-8")
    print(f"manifest: {len(available)} generated layer(s) -> {MANIFEST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
