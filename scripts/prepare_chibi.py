"""Extract the four individual stickers from the supplied DDLC chibi sheet."""

import argparse
from collections import deque
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "assets" / "ext07"
BOXES = {
    "sayori": (346, 376, 596, 716),
    "yuri": (654, 386, 906, 716),
    "monika": (973, 374, 1226, 718),
    "natsuki": (1285, 392, 1577, 716),
}


def cutout(sheet: Image.Image, box: tuple[int, int, int, int]) -> Image.Image:
    sprite = sheet.crop(box).convert("RGBA")
    width, height = sprite.size
    colors = sprite.load()
    reference = sheet.load()
    background = [reference[box[0] + x, 340] for x in range(width)]
    queued = set()
    pending = deque()

    def queue(x: int, y: int) -> None:
        if (x, y) not in queued:
            queued.add((x, y))
            pending.append((x, y))

    for x in range(width):
        queue(x, 0)
        queue(x, height - 1)
    for y in range(height):
        queue(0, y)
        queue(width - 1, y)

    # Remove only the matching gradient connected to an edge. The opaque
    # white sticker border protects purple hair and uniform details.
    while pending:
        x, y = pending.popleft()
        original = colors[x, y]
        delta = max(abs(color - base) for color, base in zip(original, background[x]))
        if delta > 40:
            continue
        alpha = round(max(0, delta - 12) * (255 / 28))
        colors[x, y] = (*original[:3], alpha)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < width and 0 <= ny < height:
                queue(nx, ny)

    # Normalize the four layer bounds and retain an alpha margin.
    bounds = sprite.getbbox(alpha_only=True)
    if bounds is None or bounds[0] < 2 or bounds[1] < 2 or bounds[2] > width - 2 or bounds[3] > height - 2:
        raise ValueError(f"Sticker edge or background outside crop: {box}, {bounds}")
    return sprite.crop((bounds[0] - 2, bounds[1] - 2, bounds[2] + 2, bounds[3] + 2))


def prepare_stickers(sheet_path: Path) -> None:
    with Image.open(sheet_path) as source:
        sheet = source.convert("RGB")
    if sheet.size != (1920, 1080):
        raise ValueError(f"Expected the supplied 1920×1080 sticker sheet, got {sheet.size}")

    OUTPUT.mkdir(parents=True, exist_ok=True)
    for role, box in BOXES.items():
        sprite = cutout(sheet, box)
        sprite.save(OUTPUT / f"chibi-{role}.png")
        print(role, sprite.size)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sheet", type=Path, nargs="?", default=OUTPUT / "DDLC-All_chibi.webp")
    args = parser.parse_args()
    prepare_stickers(args.sheet)


if __name__ == "__main__":
    main()
