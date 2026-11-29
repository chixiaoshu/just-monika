"""Prepare the EXT-07 crop and cutout assets from the locally supplied files."""

import argparse
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from prepare_chibi import prepare_stickers


ROOT = Path(__file__).resolve().parent.parent
INPUT = ROOT / "assets" / "ext07"
OUTPUT = ROOT / "public" / "img" / "ext07"
TITLE_SOURCE = ROOT / "assets" / "generated" / "ext07-title-club.png"
MEMBERS = ("monika", "sayori", "yuri", "natsuki")
ICONS = {"miku": "miku-neko-icon.jpg", "kafka": "kafka-icon.jpg", "perlica": "pelica-icon.jpg"}
TITLE_SEEDS = {"sayori": (223, 400), "monika": (657, 535), "yuri": (1093, 535), "natsuki": (1579, 535)}


def import_files(downloads: Path) -> None:
    INPUT.mkdir(parents=True, exist_ok=True)
    files = {name: name for name in ICONS.values()}
    files.update({f"{who}-turntable-1-lg.webm": f"{who}-turntable-1-lg.webm" for who in MEMBERS})
    files["screenshot-1795894892060.png"] = "shop-zh.png"
    files.update({name: name for name in ("Mon_cg.webp", "Epilogue.webp", "DDLC-All_chibi.webp")})
    for source, dest in files.items():
        shutil.copyfile(downloads / source, INPUT / dest)


def prepare_images() -> None:
    shop = Image.open(INPUT / "shop-zh.png").convert("RGB")
    shop.crop((0, 0, 1888, 735)).save(OUTPUT / "shop-zh.jpg", quality=94)
    shop.crop((163, 155, 565, 735)).save(OUTPUT / "card-monika.jpg", quality=94)
    shop.crop((577, 102, 1815, 735)).save(OUTPUT / "card-bundle.jpg", quality=94)
    shutil.copyfile(INPUT / "Mon_cg.webp", OUTPUT / "classroom.webp")
    shutil.copyfile(INPUT / "Epilogue.webp", OUTPUT / "club-photo.webp")
    poster = Image.open(ROOT / "assets" / "source" / "monika_poster.jpg").convert("RGB")
    poster.crop((435, 190, 1365, 1600)).save(OUTPUT / "poster-portrait.jpg", quality=94)
    for name, source in ICONS.items():
        shutil.copyfile(INPUT / source, OUTPUT / f"tile-{name}.jpg")
    for who in ("sayori", "yuri", "natsuki"):
        name = f"chibi-{who}.png"
        shutil.copyfile(INPUT / name, OUTPUT / name)
    chair = ROOT / "assets" / "generated" / "ext07-monika-chair-style.png"
    if chair.is_file():
        shutil.copyfile(chair, OUTPUT / "monika-chair-style.png")


def prepare_turntable(who: str) -> None:
    frames = OUTPUT / who
    frames.mkdir(exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-threads", "3", "-c:v", "libvpx-vp9", "-i", str(INPUT / f"{who}-turntable-1-lg.webm"),
            "-ss", "1.133333", "-frames:v", "156", "-an",
            "-vf", "crop=928:1200:176:0,scale=464:600:flags=lanczos,format=yuva420p",
            "-c:v", "libwebp", "-quality", "83", "-compression_level", "1",
            "-fps_mode", "passthrough", "-start_number", "0", str(frames / "%03d.webp"),
        ],
        check=True,
    )
    with Image.open(frames / "040.webp") as still:
        if still.mode != "RGBA" or still.getchannel("A").getextrema() != (0, 255):
            raise ValueError(f"Missing transparency in {who} turntable")
        # A separate bust crop keeps the face legible in the small locker card.
        still.crop((120, 5, 345, 275)).save(OUTPUT / f"tile-{who}.webp", quality=93)
    print(f"{who} cutout: {len(list(frames.glob('*.webp')))} frames")


def prepare_title_cast() -> None:
    with Image.open(TITLE_SOURCE) as sheet:
        art = sheet.convert("RGBA")
    alpha = art.getchannel("A")
    labels = alpha.point(lambda value: 255 if value >= 42 else 0)
    for label, seed in enumerate(TITLE_SEEDS.values(), 1):
        if labels.getpixel(seed) != 255:
            raise ValueError(f"Title character has no separate opaque area at {seed}")
        ImageDraw.floodfill(labels, seed, label)
    _, top, _, bottom = alpha.getbbox()
    for label, who in enumerate(TITLE_SEEDS, 1):
        core = labels.point(lambda value: 255 if value == label else 0)
        other = labels.point(lambda value: 255 if 0 < value < 255 and value != label else 0)
        support = ImageChops.subtract(core.filter(ImageFilter.MaxFilter(7)), other)
        layer = art.copy()
        layer.putalpha(ImageChops.multiply(alpha, support))
        left, _, right, _ = layer.getbbox()
        layer.crop((max(0, left - 6), top, min(art.width, right + 6), bottom)).save(OUTPUT / f"title-{who}.png")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--import-from", type=Path)
    parser.add_argument("--title-only", action="store_true")
    args = parser.parse_args()
    if args.import_from is not None:
        import_files(args.import_from)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    if TITLE_SOURCE.is_file() or args.title_only:
        prepare_title_cast()
    if args.title_only:
        return
    prepare_stickers(INPUT / "DDLC-All_chibi.webp")
    prepare_images()
    for who in MEMBERS:
        prepare_turntable(who)


if __name__ == "__main__":
    main()
