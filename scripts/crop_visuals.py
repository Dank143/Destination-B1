"""Crop visual aids (illustrations, diaries, pictures) for the 18 visual exercises."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PAGES = ROOT / "assets" / "pages" / "b1"
OUT = ROOT / "assets" / "crops" / "b1"
OUT.mkdir(parents=True, exist_ok=True)

# Normalized crop boxes: (page_num, x0, y0, x1, y1) in [0..1]
CROPS = {
    "unit-2-B":  (9,   0.06, 0.405, 0.90, 0.600),
    "unit-7-A":  (30,  0.04, 0.130, 0.43, 0.420),
    "unit-8-C":  (33,  0.07, 0.585, 0.98, 0.875),
    "unit-9-B":  (36,  0.04, 0.470, 0.94, 0.815),
    "unit-10-C": (42,  0.04, 0.640, 0.85, 0.845),
    "unit-11-A": (45,  0.07, 0.100, 0.96, 0.330),
    "unit-15-D": (61,  0.07, 0.145, 0.99, 0.630),
    "unit-17-D": (70,  0.04, 0.095, 0.45, 0.450),
    "unit-18-A": (72,  0.03, 0.195, 0.88, 0.440),
    "unit-22-B": (94,  0.03, 0.340, 0.97, 0.605),
    "unit-26-F": (110, 0.01, 0.690, 0.96, 0.965),
    "unit-29-D": (122, 0.03, 0.110, 0.81, 0.250),
    "unit-30-A": (124, 0.04, 0.135, 0.98, 0.315),
    "unit-32-D": (134, 0.03, 0.110, 0.98, 0.275),
    "unit-33-A": (136, 0.03, 0.200, 0.97, 0.700),
    "unit-38-F": (158, 0.04, 0.740, 0.97, 0.850),
    "unit-42-D": (173, 0.07, 0.250, 0.995, 0.745),
}

def crop_box(page_num, box):
    im = Image.open(PAGES / f"page-{page_num:03d}.jpg")
    w, h = im.size
    x0, y0, x1, y1 = box
    return im.crop((int(w * x0), int(h * y0), int(w * x1), int(h * y1)))

for name, (pg, x0, y0, x1, y1) in CROPS.items():
    cropped = crop_box(pg, (x0, y0, x1, y1))
    cropped.save(OUT / f"{name}.jpg", quality=88, optimize=True)

# Special stitched crop for unit-27-F (pics 1-3 on page 113 + pics 4-6 on page 114)
top = crop_box(113, (0.07, 0.735, 0.99, 0.835))
bot = crop_box(114, (0.02, 0.065, 0.93, 0.160))
w = max(top.width, bot.width)
gap = 12
stitched = Image.new("RGB", (w, top.height + bot.height + gap), (255, 255, 255))
stitched.paste(top, ((w - top.width) // 2, 0))
stitched.paste(bot, ((w - bot.width) // 2, top.height + gap))
stitched.save(OUT / "unit-27-F.jpg", quality=88, optimize=True)

total_kb = sum(p.stat().st_size for p in OUT.glob("*.jpg")) / 1024
print(f"Generated {len(list(OUT.glob('*.jpg')))} crops ({total_kb:.1f} KB total)")
