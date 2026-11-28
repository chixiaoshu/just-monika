"""Crop / clean the source screenshots in assets/source into public/img.

Run:  python3 scripts/prepare_assets.py   (needs Pillow)
"""
from pathlib import Path
from PIL import Image, ImageFilter, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "source"
OUT = ROOT / "public" / "img"
OUT.mkdir(parents=True, exist_ok=True)


def save(im: Image.Image, name: str, **kw):
    path = OUT / name
    if name.endswith(".jpg"):
        im.convert("RGB").save(path, quality=93, **kw)
    else:
        im.save(path, **kw)
    print("wrote", path.relative_to(ROOT), im.size)


# ---------------------------------------------------------------- shop cards
shop = Image.open(SRC / "shop_screenshot.jpg").convert("RGB")
save(shop, "shop_full.jpg")
# whole cards (we paint our own Chinese labels over the bottom strip)
save(shop.crop((22, 166, 345, 606)), "card_monika.png")
save(shop.crop((364, 166, 1373, 606)), "card_bundle.png")
# locker tiles: upper bodies only (above the original Portuguese labels)
TILE_TOP, TILE_BOTTOM = 166, 500
tiles = {
    "tile_monika.png": (22, 345),
    "tile_sayori.png": (455, 735),
    "tile_yuri.png": (745, 1010),
    "tile_natsuki.png": (1010, 1290),
}
for name, (x0, x1) in tiles.items():
    save(shop.crop((x0, TILE_TOP, x1, TILE_BOTTOM)), name)

# ------------------------------------------------------- classroom (Monika)
tw = Image.open(SRC / "epic_tweet_screenshot.png").convert("RGB")
room = tw.crop((0, 870, 1242, 1569))  # the 16:9 video frame inside the screenshot
# drop the left strip that carries the rating badge, keeping a 16:9 frame
room = room.crop((105, 0, 1242, 640))
room = room.resize((1920, int(1920 * room.size[1] / room.size[0])), Image.LANCZOS)
room = room.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
save(room, "classroom.jpg")
save(tw, "epic_tweet.jpg")

# ------------------------------------------------------------- poster art
poster = Image.open(SRC / "monika_poster.jpg").convert("RGB")
save(poster, "poster.jpg")
# close-up of the eyes / smile for the finale
save(poster.crop((560, 470, 1300, 1000)), "poster_face.jpg")

# ------------------------------------------------------------ film grain tiles
import random
for i in range(6):
    random.seed(1000 + i)
    n = Image.effect_noise((512, 512), 64).point(lambda v: max(0, min(255, int((v - 128) * 1.6 + 128))))
    save(n, f"noise{i}.png", optimize=True)

# ------------------------------------------- poster #2 (order number redacted)
poster2 = Image.open(SRC / "monika_poster_receipt_redacted.png").convert("RGB")
save(poster2, "poster2.jpg")
